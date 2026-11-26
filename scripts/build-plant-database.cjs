/**
 * Krishi Rakshak - Botanical Knowledge Base Builder & Validator
 * Preserves all 77 existing species and enriches them with the standard schema.
 * Expands with authentic Indian species across trees, fruits, vegetables, flowers,
 * medicinal plants, weeds, spices, herbs, plantation, and ornamentals.
 */

const fs = require('fs');
const path = require('path');

// 1. Read existing PLANT_DATABASE
const existingFile = path.resolve(__dirname, '../artifacts/croplens/src/lib/plant-database.ts');
const existingCode = fs.readFileSync(existingFile, 'utf8');

// Evaluate PLANT_DATABASE from existing code
let existingPlants = [];
try {
  // Extract PLANT_DATABASE array content
  const startIdx = existingCode.indexOf('export const PLANT_DATABASE: PlantRecord[] = [');
  if (startIdx === -1) {
    throw new Error('PLANT_DATABASE declaration not found in plant-database.ts');
  }
  const arrayCode = existingCode.substring(startIdx + 'export const PLANT_DATABASE: PlantRecord[] = ['.length - 1);
  // Find matching closing bracket
  let depth = 0;
  let endIdx = -1;
  for (let i = 0; i < arrayCode.length; i++) {
    if (arrayCode[i] === '[') depth++;
    else if (arrayCode[i] === ']') {
      depth--;
      if (depth === 0) {
        endIdx = i;
        break;
      }
    }
  }
  if (endIdx === -1) {
    throw new Error('Could not find closing bracket of PLANT_DATABASE');
  }
  const cleanJsonLike = arrayCode.substring(0, endIdx + 1);
  // Execute in isolated function
  const fn = new Function(`return ${cleanJsonLike};`);
  existingPlants = fn();
  console.log(`Successfully extracted ${existingPlants.length} existing plants.`);
} catch (err) {
  console.error('Failed to parse existing plants:', err);
  process.exit(1);
}

if (existingPlants.length !== 77) {
  console.warn(`WARNING: Expected 77 existing plants, found ${existingPlants.length}`);
}

module.exports = { existingPlants };
