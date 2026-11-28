export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const endpoint = process.env.LANGFLOW_API_URL;

  if (!endpoint) {
    return res.status(500).json({
      error: "Langflow URL belum dikonfigurasi"
    });
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true"
      },
      body: JSON.stringify(req.body)
    });

    const result = await response.text();

    return res.status(response.status).send(result);

  } catch (error) {
    console.error("Langflow error:", error);

    return res.status(500).json({
      error: "Gagal menghubungi Langflow"
    });
  }
}
