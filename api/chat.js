export default async function handler(req, res) {
  // Hanya menerima POST
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Ambil konfigurasi dari Vercel
  const endpoint = process.env.LANGFLOW_API_URL;
  const apiKey = process.env.LANGFLOW_API_KEY;

  if (!endpoint) {
    return res.status(500).json({
      error: "LANGFLOW_API_URL belum dikonfigurasi"
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "LANGFLOW_API_KEY belum dikonfigurasi"
    });
  }

  try {
    // Header untuk autentikasi Langflow
    const headers = {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      "x-api-key": apiKey
    };

    // Kirim pesan ke Langflow
    const response = await fetch(endpoint, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(req.body)
    });

    const result = await response.text();

    // Teruskan hasil Langflow ke website
    return res
      .status(response.status)
      .send(result);

  } catch (error) {
    console.error("Langflow error:", error);

    return res.status(500).json({
      error: "Gagal menghubungi Langflow",
      detail: error.message
    });
  }
}
