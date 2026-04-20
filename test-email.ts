/**
 * Test email functionality
 * Run with: npm run test:email
 */
import { getEmailConfig } from './src/config/email';
import { Container } from './src/config/container';

async function testEmail() {
  console.log('🧪 Testing Email System...\n');

  try {
    // 1. Check current email configuration
    console.log('📋 1. Email Configuration:');
    const config = getEmailConfig();
    console.log(`   Host: ${config.host}:${config.port}`);
    console.log(`   Mock Mode: ${config.mock ? '✅ Enabled' : '❌ Disabled'}`);
    console.log(`   From: ${config.from.name} <${config.from.address}>`);

    if (config.mock) {
      console.log('   🔄 Running in MOCK mode - emails will be simulated\n');
    } else {
      console.log('   📧 Running in SMTP mode - emails will be sent via Gmail\n');
    }

    // 2. Get email service from container
    console.log('🔧 2. Initializing Email Service...');
    const container = Container.getInstance();
    const emailService = container.emailService;
    console.log('   ✅ Email service ready\n');

    // 3. Test email sending
    console.log('📤 3. Sending Test Email...');
    const testData = {
      filename: 'test-payments.csv',
      batchId: 'test-batch-001',
      totalRecords: 5,
      successCount: 4,
      errorCount: 1,
      errors: [
        {
          line: 3,
          row: { documento_cliente: '12345', monto: 'invalid' },
          error: 'El monto debe ser un número válido',
        },
      ],
      processingTime: 1250,
      processedAt: new Date(),
    };

    await emailService.sendProcessingSummary(
      testData,
      process.env.TEST_EMAIL || 'test@example.com'
    );

    if (config.mock) {
      console.log('   ✅ Mock email logged successfully');
      console.log('   📝 Check console logs above for "Mock Email Sent" message');
    } else {
      console.log('   ✅ Real email sent via SMTP');
      console.log(`   📬 Check inbox: ${process.env.TEST_EMAIL || 'your-email@gmail.com'}`);
      console.log('   💡 Also check SPAM/Promotions folder');
    }
  } catch (error) {
    console.log('❌ Email Test Failed:');

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.log(`   Error: ${errorMessage}`);

    // Common error solutions
    if (errorMessage.includes('Missing credentials') || errorMessage.includes('authentication')) {
      console.log('\n🔧 SOLUTION:');
      console.log('   1. Set EMAIL_MOCK=true for testing without Gmail');
      console.log('   2. Or configure Gmail App Password:');
      console.log('      - EMAIL_FROM=your-email@gmail.com');
      console.log('      - EMAIL_PASS=your-app-password');
    }

    if (errorMessage.includes('connect') || errorMessage.includes('timeout')) {
      console.log('\n🔧 SOLUTION:');
      console.log('   1. Check internet connection');
      console.log('   2. Verify EMAIL_HOST and EMAIL_PORT settings');
    }
  }

  console.log('\n🏁 Email Test Complete!');
}

// Run test
testEmail().catch(console.error);
