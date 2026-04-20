class ApiClient {
  constructor(baseURL = '/api') {
    this.baseURL = baseURL;
  }

  async uploadCSV(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${this.baseURL}/payments/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle new error response format
        const errorMessage =
          data.error?.message || data.message || `HTTP ${response.status}: ${response.statusText}`;
        const errorCode = data.error?.code || 'UNKNOWN_ERROR';
        throw new Error(`${errorMessage} (${errorCode})`);
      }

      // Handle new success response format
      if (data.success === false) {
        const errorMessage = data.error?.message || 'Unknown error occurred';
        const errorCode = data.error?.code || 'UNKNOWN_ERROR';
        throw new Error(`${errorMessage} (${errorCode})`);
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async healthCheck() {
    try {
      const response = await fetch('/health');
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
}

window.ApiClient = ApiClient;
