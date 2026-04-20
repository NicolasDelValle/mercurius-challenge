import type { ProcessingSummary } from '@modules/payments/types';

export function generateProcessingSummaryEmail(data: ProcessingSummary): string {
  const { batchId, filename, totalRecords, successCount, errorCount, processedAt, errors } = data;

  const successRate = totalRecords > 0 ? ((successCount / totalRecords) * 100).toFixed(1) : '0.0';

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Processing Summary</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      color: #2563eb;
      margin-top: 0;
      font-size: 24px;
    }
    .summary {
      background: #f8fafc;
      border-left: 4px solid #2563eb;
      padding: 15px;
      margin: 20px 0;
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e2e8f0;
    }
    .summary-item:last-child {
      border-bottom: none;
    }
    .label {
      font-weight: 600;
      color: #64748b;
    }
    .value {
      color: #0f172a;
    }
    .success {
      color: #16a34a;
      font-weight: 600;
    }
    .error {
      color: #dc2626;
      font-weight: 600;
    }
    .error-section {
      margin-top: 30px;
    }
    .error-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
      font-size: 14px;
    }
    .error-table th {
      background: #fee2e2;
      color: #991b1b;
      padding: 10px;
      text-align: left;
      font-weight: 600;
    }
    .error-table td {
      padding: 10px;
      border-bottom: 1px solid #e2e8f0;
    }
    .error-table tr:last-child td {
      border-bottom: none;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .badge-success {
      background: #dcfce7;
      color: #166534;
    }
    .badge-warning {
      background: #fef3c7;
      color: #92400e;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Procesamiento de pagos completado</h1>
    
    <p>Tu archivo CSV ha sido procesado correctamente. Aquí tienes un resumen de los resultados:</p>
    
    <div class="summary">
      <div class="summary-item">
        <span class="label">Nombre del archivo:</span>
        <span class="value">${filename}</span>
      </div>
      <div class="summary-item">
        <span class="label">ID del lote:</span>
        <span class="value">${batchId}</span>
      </div>
      <div class="summary-item">
        <span class="label">Procesado en:</span>
        <span class="value">${processedAt.toLocaleString()}</span>
      </div>
      <div class="summary-item">
        <span class="label">Total de registros:</span>
        <span class="value">${totalRecords}</span>
      </div>
      <div class="summary-item">
        <span class="label">Éxitos:</span>
        <span class="value success">${successCount} (${successRate}%)</span>
      </div>
      <div class="summary-item">
        <span class="label">Errores:</span>
        <span class="value error">${errorCount}</span>
      </div>
    </div>

    ${
      errorCount > 0
        ? `
    <div class="error-section">
      <h2 style="color: #dc2626; font-size: 18px;">Errores encontrados</h2>
      <p>Los siguientes registros no pudieron ser procesados:</p>
      
      <table class="error-table">
        <thead>
          <tr>
            <th>Línea</th>
            <th>Error</th>
            <th>Datos</th>
          </tr>
        </thead>
        <tbody>
          ${
            errors
              ?.slice(0, 10)
              .map(
                (err) => `
          <tr>
            <td><strong>${err.line}</strong></td>
            <td>${err.error}</td>
            <td style="font-size: 12px; color: #64748b;">${JSON.stringify(err.row).substring(0, 100)}...</td>
          </tr>
          `
              )
              .join('') || ''
          }
          ${
            errors && errors.length > 10
              ? `
          <tr>
            <td colspan="3" style="text-align: center; color: #64748b;">
              ... and ${errors.length - 10} more errors
            </td>
          </tr>
          `
              : ''
          }
        </tbody>
      </table>
      
      <p style="margin-top: 15px; font-size: 14px; color: #64748b;">
        <strong>Consejo:</strong> Corrige los errores en tu archivo CSV y súbelo nuevamente para procesar los registros fallidos.
      </p>
    </div>
    `
        : `
    <div style="background: #dcfce7; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
      <p style="margin: 0; color: #166534; font-weight: 600;">
        Todos los registros se procesaron correctamente
      </p>
    </div>
    `
    }

    <div class="footer">
      <p>Este es un correo automatizado del Procesador de Pagos Mercurius.</p>
      <p>ID del lote: ${batchId}</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
