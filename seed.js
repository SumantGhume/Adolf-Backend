require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Product = require('./models/Product');

const SEED_PRODUCTS = [
  {
    title: 'Three Phase Servo Controlled Voltage Stabilizer Control Card',
    slug: 'three-phase-servo-stabilizer-control-card',
    category: 'Three Phase Servo',
    badge: 'Class 0.5 Metering',
    shortDescription:
      'High-precision 3-phase servo stabilizer controller with Class 0.5 digital voltmeter & ammeter, intelligent inrush differentiation, and configurable fault logging.',
    fullDescription:
      'Engineered for heavy industrial 3-phase servo stabilizers, this microcontroller-based control card integrates True-RMS Class 0.5 digital metering with multi-tier voltage, overload, phase-reverse, and single-phasing protections. Built-in password-protected calibration, auto-scaling, and non-volatile error logs ensure dependable operation in demanding factory and CNC environments.',
    specs: [
      { label: 'Metering Accuracy', value: 'Class 0.5 Digital Voltmeter & Ammeter' },
      { label: 'Phase Configuration', value: '3-Phase (Line-to-Line & Line-to-Neutral)' },
      { label: 'Voltage Protection', value: 'Configurable High / Low Cut-Off + Spike Guard' },
      { label: 'Phase Faults', value: 'Optional Phase Reverse & Single Phasing Protection' },
      { label: 'Current Logic', value: 'Inrush vs. Sustained Error Current Differentiation' },
      { label: 'Calibration Security', value: 'Password-Protected Setup & Auto Scaling' },
      { label: 'Timers & Recovery', value: 'Programmable Auto Restart, Cut-Off & Overload Retrieval' },
      { label: 'Diagnostics', value: 'Non-Volatile Error Log Entry History' },
    ],
    features: [
      'Class 0.5 precision digital voltmeter and ammeter built on-board',
      'Distinguishes motor/transformer starting inrush from true overload error current',
      'Optional phase reversal and single-phasing trip protection',
      'Password-protected calibration preventing unauthorized field tampering',
      'Auto scaling and programmable auto-restart / cut-off timers',
      'Spike protection with overload retrieval even after power-off cycle',
      'Persistent error log entry for rapid field diagnostics',
    ],
    applications: [
      'Industrial 3-Phase Servo Voltage Stabilizers (15 kVA – 500+ kVA)',
      'CNC Machining Centers & Automated Production Lines',
      'Medical Imaging, MRI & Diagnostic Labs',
      'Textile, Printing & Packaging Machinery',
    ],
    featured: true,
    order: 1,
    images: [],
  },
  {
    title: 'Single Phase Servo Controlled Voltage Stabilizer Control Card',
    slug: 'single-phase-servo-stabilizer-control-card',
    category: 'Single Phase Servo',
    badge: 'Dual True-RMS Display',
    shortDescription:
      'Dual-display single-phase servo control card displaying Vin, Vout, Frequency, and Current with Class 0.5 accuracy and configurable protections.',
    fullDescription:
      'A compact, high-reliability single-phase servo stabilizer control card featuring a crisp dual digital display for simultaneous monitoring of Input Voltage (Vin), Output Voltage (Vout), Line Frequency, and Load Current. Designed with full user-configurable trip thresholds, hysteresis control, and persistent error logging.',
    specs: [
      { label: 'Display Telemetry', value: 'Dual Digital Display (Vin, Vout, Frequency, Current)' },
      { label: 'Metering Class', value: 'Class 0.5 Precision Metering' },
      { label: 'Configurable Limits', value: 'User-Settable HVI, LVI, HVO, LVO & Overload' },
      { label: 'Fault Diagnostics', value: 'On-Board Error Logging & Trip Reason Indicator' },
      { label: 'Recovery Control', value: 'Programmable Power-On Delay & Auto-Reset Timer' },
      { label: 'Calibration', value: 'Software Digital Calibration (Zero Pot Drift)' },
    ],
    features: [
      'Dual-readout display for Vin, Vout, Frequency, and Load Current',
      'Class 0.5 metering accuracy for industrial & commercial compliance',
      'Fully configurable high/low voltage and overload cut-off thresholds',
      'Built-in error log recording recent trip events',
      'Fast servo motor drive response with zero-hunting deadband control',
    ],
    applications: [
      'Single Phase Servo Voltage Stabilizers (1 kVA – 30 kVA)',
      'Commercial Office & Retail Power Conditioning',
      'Laboratory Instruments & Telecom Equipment',
    ],
    featured: true,
    order: 2,
    images: [],
  },
  {
    title: 'Adolf: 1-Phase 12V DC Motor Stabilizer Controller (SCVS1-DC)',
    slug: 'scvs1-dc-12v-motor-stabilizer-controller',
    category: 'Single Phase Servo',
    badge: 'SCVS1-DC High-Speed',
    shortDescription:
      'Dedicated 12V DC servo motor stabilizer controller with 7-segment rolling display, overload auto-on lock, and adaptable high-speed correction.',
    fullDescription:
      'The SCVS1-DC is purpose-built for single-phase 12V DC motor-driven servo stabilizers demanding rapid dynamic voltage correction. It enforces strict prohibition of auto-on during overload events to safeguard connected loads, while offering fine-grained configurability for HVI/LVI/HVO/LVO/OVL thresholds, hysteresis, and motor sensitivity.',
    specs: [
      { label: 'Model Code', value: 'SCVS1-DC' },
      { label: 'Motor Drive', value: '12V DC Servo Motor Bi-Directional Driver' },
      { label: 'Display Type', value: 'High-Brightness 7-Segment Rolling Display' },
      { label: 'Threshold Controls', value: 'Configurable HVI, LVI, HVO, LVO & OVL Limits' },
      { label: 'Safety Interlock', value: 'Prohibition of Auto-On During Overload Fault' },
      { label: 'Control Tuning', value: 'Adjustable Hysteresis & Correction Sensitivity' },
      { label: 'Response Profile', value: 'Adaptable High-Speed Dynamic Voltage Correction' },
    ],
    features: [
      'Direct 12V DC servo motor control stage for compact stabilizer builds',
      'Prohibition of auto-on during overload condition prevents repeated fault cycling',
      'Clear 7-segment rolling display cycling Vin, Vout, and load parameters',
      'Field-configurable HVI, LVI, HVO, LVO, OVL, hysteresis, and sensitivity',
      'Adaptable high-speed correction algorithm reduces overshoot & hunting',
    ],
    applications: [
      'Compact 1-Phase 12V DC Servo Stabilizers',
      'Residential Mainline & HVAC Protection Units',
      'Small Commercial & Clinic Power Backups',
    ],
    featured: true,
    order: 3,
    images: [],
  },
  {
    title: 'Automatic Voltage Regulator (AVR)',
    slug: 'automatic-voltage-regulator-avr-7-step',
    category: 'AVR',
    badge: '90V–440V Wide Range',
    shortDescription:
      '7-step, 5-relay Automatic Voltage Regulator card supporting an ultra-wide 90V–440V input window with heavy-duty relay compatibility.',
    fullDescription:
      'Designed for rugged relay-based voltage regulation in areas experiencing extreme grid fluctuations, the ADOLF 7-Step, 5-Relay AVR control card seamlessly tracks 90V to 440V AC with a dedicated output cut-off relay. Engineered to drive heavy-duty industrial relays up to 2A / 100V coil ratings.',
    specs: [
      { label: 'Regulation Topology', value: '7-Step Buck/Boost Switching via 5 Relays' },
      { label: 'Input Voltage Range', value: '90V – 440V AC Ultra-Wide Operating Window' },
      { label: 'Output Protection', value: 'Dedicated Hi/Low Cut-Off Relay Stage' },
      { label: 'Relay Drive Capacity', value: 'Heavy-Duty Relay Compatibility up to 2A / 100V' },
      { label: 'Switching Logic', value: 'Zero-Cross / Hysteresis Guarded Tap Changing' },
      { label: 'Delay Timer', value: 'Initial Power-On & Fault Recovery Timer' },
    ],
    features: [
      '7 discrete voltage correction steps using 5 control relays + cut-off stage',
      'Handles extreme brownouts and surges across 90V–440V AC',
      'Heavy-duty driver stage compatible with relays up to 2A / 100V',
      'Anti-chatter hysteresis prevents relay contact arcing on borderline voltages',
    ],
    applications: [
      'Mainline Relay-Based Voltage Stabilizers',
      'Air Conditioner & Refrigeration Heavy-Duty Stabilizers',
      'Rural & Semi-Urban Industrial Feeders with Wide Swings',
    ],
    featured: true,
    order: 4,
    images: [],
  },
  {
    title: 'Vending Machine Control Cards',
    slug: 'vending-machine-control-cards',
    category: 'Vending Controllers',
    badge: '4-Channel + EEPROM',
    shortDescription:
      'All-in-one vending automation PCB with integrated 85–265V SMPS, dual battery support, 4 motor channels, 20x4 LCD, and EEPROM failure retention.',
    fullDescription:
      'A complete embedded vending machine controller engineered for unmanned automated dispensing kiosks. Integrates an 85–265V AC universal power section, smart battery management for 7.4V 2S Lithium or 12V VRLA backups, up to 4 independent motor/feedback sensor channels, coin acceptor lockout protection, and 20x4 character LCD interface.',
    specs: [
      { label: 'Integrated Power', value: '85V – 265V AC Universal On-Board Supply' },
      { label: 'Battery Support', value: '7.4V 2S Lithium-Ion or 12V VRLA Protection' },
      { label: 'Dispense Channels', value: 'Up to 4 Motor + Optical/Limit Feedback Sensors' },
      { label: 'User Interface', value: '20x4 Alphanumeric LCD Display Driver' },
      { label: 'Coin Validator Logic', value: 'Auto Coin Rejection on Low Battery or Empty Stock' },
      { label: 'Memory Persistence', value: 'EEPROM Power-Failure Sales & Stock Retention' },
    ],
    features: [
      'Integrated 85–265V AC power supply eliminates bulky external adapters',
      'Intelligent charging & deep-discharge protection for 7.4V 2S Li-Ion or 12V VRLA',
      'Supports up to 4 motorized spiral/actuator channels with feedback verification',
      'Automatic coin acceptor inhibit/rejection during low battery or out-of-stock state',
      'EEPROM non-volatile memory preserves stock counts and audit totals across power cuts',
    ],
    applications: [
      'Sanitary Napkin & Healthcare Vending Machines',
      'Snack, Beverage & Industrial PPE Dispensing Kiosks',
      'Automated Water & Token Dispensing Units',
    ],
    featured: true,
    order: 5,
    images: [],
  },
  {
    title: 'Home Protector (Hi-Low Cut-Off with Display Controller)',
    slug: 'home-protector-hi-low-cutoff-controller',
    category: 'Home Protectors',
    badge: 'Class 0.5 Voltmeter',
    shortDescription:
      'Compact mainline home appliance guard featuring 270VAC Hi-cut, 170VAC Low-cut, Class 0.5 voltmeter, bypass switch, and 10s/15s ON timer.',
    fullDescription:
      'Built to safeguard domestic appliances, refrigerators, and home distribution boards from damaging grid surges and brownouts. Combines a Class 0.5 digital voltmeter with crisp LED status indicators, 5V switching hysteresis, selectable 10s/15s compressor-safe ON delay timer, low-cut bypass option, and precision potentiometer calibration.',
    specs: [
      { label: 'High Voltage Cut-Off', value: '270V AC (±5V Hysteresis)' },
      { label: 'Low Voltage Cut-Off', value: '170V AC (±5V Hysteresis)' },
      { label: 'Display Metering', value: 'Class 0.5 Digital Voltmeter + LED Status Indicators' },
      { label: 'Delay Timer', value: 'Selectable 10s / 15s Power-ON Delay' },
      { label: 'Bypass Mode', value: 'Dedicated Low-Cut Bypass Switch Support' },
      { label: 'Calibration', value: 'On-Board Precision Potentiometer Calibration' },
      { label: 'Relay Drive', value: '12V DC Relay Driver (Coil >= 50 Ohm)' },
    ],
    features: [
      'Factory-calibrated 270VAC Hi-Cut and 170VAC Low-Cut with 5V anti-chatter hysteresis',
      'Clear Class 0.5 digital voltmeter paired with Normal / Hi / Low / Delay LED indicators',
      'Low-cut bypass switch allows emergency operation during prolonged low voltage',
      '10s / 15s ON delay timer protects refrigerator & AC compressors',
      'Drives standard 12V relays (>= 50 Ohm coil) with clean potentiometer calibration',
    ],
    applications: [
      'Residential Mainline Over/Under Voltage Protectors',
      'Refrigerator, Deep Freezer & Split AC Guard Units',
      'Small Office UPS & Inverter Input Protection',
    ],
    featured: true,
    order: 6,
    images: [],
  },
];

async function runSeed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB for seeding...');

    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@adolfsolutions.com').toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Adolf@2026!Secure';
    const adminName = process.env.SEED_ADMIN_NAME || 'ADOLF Admin';

    const existingAdmin = await Admin.findOne({ email: adminEmail });
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    if (!existingAdmin) {
      await Admin.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'superadmin',
      });
      console.log(`Created default Admin user: ${adminEmail}`);
    } else {
      existingAdmin.passwordHash = passwordHash;
      existingAdmin.name = adminName;
      await existingAdmin.save();
      console.log(`Updated existing Admin credentials for: ${adminEmail}`);
    }

    for (const item of SEED_PRODUCTS) {
      await Product.findOneAndUpdate(
        { slug: item.slug },
        {
          $setOnInsert: { images: [] },
          $set: {
            title: item.title,
            category: item.category,
            badge: item.badge,
            shortDescription: item.shortDescription,
            fullDescription: item.fullDescription,
            specs: item.specs,
            features: item.features,
            applications: item.applications,
            featured: item.featured,
            order: item.order,
          },
        },
        { upsert: true, new: true }
      );
    }

    console.log(`Seeded ${SEED_PRODUCTS.length} ADOLF Solutions core product lines.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

runSeed();
