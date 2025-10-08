/**
 * Test Script voor Fallback Route Generator
 * 
 * Dit script demonstreert de fallback route generation functionaliteit
 * Run met: npx tsx src/scripts/testFallback.ts
 */

import { generateFallbackRoutes } from '../utils/mockDataGenerator';

console.log('🧪 Fallback Route Generator - Test Script\n');
console.log('='.repeat(60));

// Test 1: Onbekende locaties
console.log('\n📍 TEST 1: Onbekende Locaties (Rotterdam → Groningen)');
console.log('-'.repeat(60));

const test1 = generateFallbackRoutes({
  from: 'rotterdam',
  to: 'groningen',
  arrivalTime: '14:00',
  isArrival: true,
  numRoutes: 5,
});

console.log(`✅ Gegenereerd: ${test1.length} routes`);
test1.forEach((route, idx) => {
  console.log(`\nRoute ${idx + 1}: ${route.routeName}`);
  console.log(`  ⏰ ${route.departureTime} → ${route.arrivalTime} (${route.actualDuration} min)`);
  console.log(`  🔄 Overstappen: ${route.changes}`);
  console.log(`  💰 Prijs: €${route.currentPrice.toFixed(2)}`);
  console.log(`  ⏱️  Vertraging: ${route.delay} min ${route.delay > 0 ? `(${route.delayReason})` : ''}`);
  console.log(`  👥 Bezetting: ${route.occupancyLevel} (${route.seatsAvailable}/${route.totalSeats} stoelen)`);
  console.log(`  🌤️  Weer: ${route.weather}`);
});

// Test 2: Nachttrein
console.log('\n\n📍 TEST 2: Nachttrein (Amsterdam → Parijs)');
console.log('-'.repeat(60));

const test2 = generateFallbackRoutes({
  from: 'amsterdam',
  to: 'parijs',
  departureTime: '23:30',
  isArrival: false,
  numRoutes: 3,
});

console.log(`✅ Gegenereerd: ${test2.length} routes`);
test2.forEach((route, idx) => {
  console.log(`\nRoute ${idx + 1}: ${route.routeName}`);
  console.log(`  ⏰ Vertrek: ${route.departureTime} → Aankomst: ${route.arrivalTime}`);
  console.log(`  💰 Nachtprijs: €${route.currentPrice.toFixed(2)} ${route.discount ? `(-${route.discount}%)` : ''}`);
  console.log(`  🛌 Bezetting: ${route.occupancyLevel}`);
});

// Test 3: Spitsuur
console.log('\n\n📍 TEST 3: Spitsuur (Utrecht → Schiphol)');
console.log('-'.repeat(60));

const test3 = generateFallbackRoutes({
  from: 'utrecht',
  to: 'schiphol',
  departureTime: '08:00',
  isArrival: false,
  numRoutes: 4,
});

console.log(`✅ Gegenereerd: ${test3.length} routes`);
test3.forEach((route, idx) => {
  console.log(`\nRoute ${idx + 1}: ${route.routeName}`);
  console.log(`  ⏰ ${route.departureTime} → ${route.arrivalTime}`);
  console.log(`  💰 Spitsprijs: €${route.currentPrice.toFixed(2)}`);
  console.log(`  🚂 Type: ${route.travelClass}`);
  console.log(`  👥 Drukte: ${route.occupancyLevel} (${route.seatsAvailable} stoelen vrij)`);
});

// Test 4: Weekend reis
console.log('\n\n📍 TEST 4: Weekend Reis (Maastricht → Amsterdam)');
console.log('-'.repeat(60));

const test4 = generateFallbackRoutes({
  from: 'maastricht',
  to: 'amsterdam',
  arrivalTime: '15:00',
  isArrival: true,
  numRoutes: 6,
});

console.log(`✅ Gegenereerd: ${test4.length} routes`);
test4.forEach((route, idx) => {
  console.log(`\nRoute ${idx + 1}: ${route.routeName}`);
  console.log(`  ⏰ ${route.departureTime} → ${route.arrivalTime}`);
  console.log(`  🔄 Overstappen: ${route.changes}x`);
  console.log(`  💰 €${route.currentPrice.toFixed(2)} ${route.discount ? `(weekend korting: -${route.discount}%)` : ''}`);
  console.log(`  🌍 CO2: ${route.co2Emission}g`);
  console.log(`  ♿ Toegankelijk: ${route.accessibility.wheelchairAccessible ? '✅' : '❌'}`);
});

// Test 5: Route met veel overstappen
console.log('\n\n📍 TEST 5: Complexe Route (Vlissingen → Enschede)');
console.log('-'.repeat(60));

const test5 = generateFallbackRoutes({
  from: 'vlissingen',
  to: 'enschede',
  departureTime: '10:00',
  isArrival: false,
  numRoutes: 7,
});

console.log(`✅ Gegenereerd: ${test5.length} routes (maximum)`);
console.log('\n🎯 Sorteer op snelheid:');
const sortedBySpeed = [...test5].sort((a, b) => a.actualDuration - b.actualDuration);
sortedBySpeed.slice(0, 3).forEach((route, idx) => {
  console.log(`\n  ${idx + 1}. ${route.routeName}`);
  console.log(`     ⚡ ${route.actualDuration} min (${route.changes} overstap${route.changes !== 1 ? 'pen' : ''})`);
  console.log(`     💰 €${route.currentPrice.toFixed(2)}`);
});

console.log('\n\n💰 Sorteer op prijs:');
const sortedByPrice = [...test5].sort((a, b) => a.currentPrice - b.currentPrice);
sortedByPrice.slice(0, 3).forEach((route, idx) => {
  console.log(`\n  ${idx + 1}. ${route.routeName}`);
  console.log(`     💰 €${route.currentPrice.toFixed(2)}`);
  console.log(`     ⏱️  ${route.actualDuration} min`);
});

// Statistieken
console.log('\n\n📊 STATISTIEKEN');
console.log('='.repeat(60));

const allRoutes = [...test1, ...test2, ...test3, ...test4, ...test5];
console.log(`Totaal routes gegenereerd: ${allRoutes.length}`);
console.log(`Gemiddelde reistijd: ${Math.round(allRoutes.reduce((sum, r) => sum + r.actualDuration, 0) / allRoutes.length)} min`);
console.log(`Gemiddelde prijs: €${(allRoutes.reduce((sum, r) => sum + r.currentPrice, 0) / allRoutes.length).toFixed(2)}`);
console.log(`Routes met vertraging: ${allRoutes.filter(r => r.delay > 0).length} (${Math.round(allRoutes.filter(r => r.delay > 0).length / allRoutes.length * 100)}%)`);
console.log(`Gemiddelde vertraging: ${Math.round(allRoutes.reduce((sum, r) => sum + r.delay, 0) / allRoutes.filter(r => r.delay > 0).length)} min`);

const changesCounts = {
  direct: allRoutes.filter(r => r.changes === 0).length,
  one: allRoutes.filter(r => r.changes === 1).length,
  two: allRoutes.filter(r => r.changes === 2).length,
};
console.log(`\nOverstappen verdeling:`);
console.log(`  - Direct: ${changesCounts.direct} (${Math.round(changesCounts.direct / allRoutes.length * 100)}%)`);
console.log(`  - 1 overstap: ${changesCounts.one} (${Math.round(changesCounts.one / allRoutes.length * 100)}%)`);
console.log(`  - 2 overstappen: ${changesCounts.two} (${Math.round(changesCounts.two / allRoutes.length * 100)}%)`);

const classCounts: Record<string, number> = {};
allRoutes.forEach(r => {
  const cls = r.travelClass || 'Onbekend';
  classCounts[cls] = (classCounts[cls] || 0) + 1;
});
console.log(`\nTrein types:`);
Object.entries(classCounts).forEach(([cls, count]) => {
  console.log(`  - ${cls}: ${count} (${Math.round(count / allRoutes.length * 100)}%)`);
});

console.log('\n\n✅ Tests voltooid!');
console.log('='.repeat(60));
