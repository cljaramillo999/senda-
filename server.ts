import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable JSON request body parsing
  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Conversational AI Scheduling Assistant Endpoint
  app.post("/api/asistente", async (req, res) => {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Faltan 'messages' en el cuerpo de la petición." });
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error: "API_KEY_MISSING",
          message: "La clave GEMINI_API_KEY no ha sido configurada en settings de la plataforma."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      // System Instructions that explicitly guide the AI as requested by the user
      const systemInstruction = 
        "Eres un asistente de agendamiento virtual para Senda Compañía de Cuidado. " +
        "Tu objetivo es obtener el nombre, correo electrónico y la fecha/hora deseada por el cliente. " +
        "Sé sumamente amable, profesional, empático y estructurado en tus respuestas. " +
        "Una vez que tengas estos tres datos (nombre completo, correo electrónico válido, y fecha/hora elegida) " +
        "y el cliente te confirme que están correctos, DEBES ejecutar la función enviarCorreoConfirmacion inmediatamente. " +
        "No ejecutes la función de manera prematura; asegúrate de listar los datos recogidos primero y pedir una confirmación clara (ej. '¿Son correctos estos datos?'). " +
        "Cuando el cliente diga que sí o valide, realiza la llamada a la herramienta inmediatamente.";

      // Map incoming UI-formatted messages to Gemini SDK contents structure
      const contents = messages.map(msg => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.text }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.4, // Keep it precise and structured
          tools: [
            {
              functionDeclarations: [
                {
                  name: "enviarCorreoConfirmacion",
                  description: "Ejecuta el agendamiento del servicio y envía el correo electrónico detallado de confirmación al cliente una vez obtenidos y confirmados su nombre, correo y fecha/hora.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      nombre: {
                        type: Type.STRING,
                        description: "Nombre completo del solicitante o cliente."
                      },
                      correo: {
                        type: Type.STRING,
                        description: "Correo electrónico del cliente para recibir la confirmación."
                      },
                      fechaHora: {
                        type: Type.STRING,
                        description: "Fecha y hora deseada de la cita de servicio programado."
                      },
                      servicioDeseado: {
                        type: Type.STRING,
                        description: "Nombre o descripción del servicio que desea agendar (por ejemplo, 'Estimulación Cognitiva', 'Apoyo Psicológico', etc.). Opcional, deducido del contexto."
                      }
                    },
                    required: ["nombre", "correo", "fechaHora"]
                  }
                }
              ]
            }
          ]
        }
      });

      // Process and inspect potential function calls from the model response
      const functionCalls = response.functionCalls;
      const text = response.text || "";

      res.json({
        text: text,
        functionCalls: functionCalls || null
      });

    } catch (error: any) {
      console.error("Error en la ejecución de la consulta Gemini API:", error);
      res.status(500).json({
        error: "SERVER_ERROR",
        message: error.message || "Ocurrió un error en el servidor al consultar el Asistente Virtual."
      });
    }
  });

  // Vite middleware setup (development vs production)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server con Vite corriendo sobre http://0.0.0.0:${PORT}`);
  });
}

startServer();
