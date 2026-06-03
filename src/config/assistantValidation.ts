/**
 * Assistant Expression, Pose, and Reaction Combo Validation
 * Validates that all 100/100/100 items are present and references are valid
 */

import { assistantExpressions, assistantExpressionIds } from './assistantExpressions';
import { assistantBodyPoses, assistantPoseIds } from './assistantBodyLanguage';
import { assistantReactionCombos } from './assistantReactionCombos';

export interface ValidationReport {
  expressionCount: number;
  poseCount: number;
  comboCount: number;
  expressionCountValid: boolean;
  poseCountValid: boolean;
  comboCountValid: boolean;
  allReferencesValid: boolean;
  invalidCombos: Array<{ id: string; label: string; issues: string[] }>;
  warnings: string[];
  errors: string[];
}

export function validateAssistantSystem(): ValidationReport {
  const report: ValidationReport = {
    expressionCount: assistantExpressions.length,
    poseCount: assistantBodyPoses.length,
    comboCount: assistantReactionCombos.length,
    expressionCountValid: assistantExpressions.length === 100,
    poseCountValid: assistantBodyPoses.length === 100,
    comboCountValid: assistantReactionCombos.length === 100,
    allReferencesValid: true,
    invalidCombos: [],
    warnings: [],
    errors: [],
  };

  // Validate expressions count
  if (!report.expressionCountValid) {
    report.errors.push(
      `Expected 100 expressions, but found ${report.expressionCount}`
    );
  }

  // Validate poses count
  if (!report.poseCountValid) {
    report.errors.push(
      `Expected 100 poses, but found ${report.poseCount}`
    );
  }

  // Validate combos count
  if (!report.comboCountValid) {
    report.errors.push(
      `Expected 100 combos, but found ${report.comboCount}`
    );
  }

  // Validate combo references
  const invalidCombos: Array<{ id: string; label: string; issues: string[] }> = [];

  assistantReactionCombos.forEach((combo) => {
    const issues: string[] = [];

    // Check if expression exists
    if (!assistantExpressionIds.has(combo.expression)) {
      issues.push(
        `Expression "${combo.expression}" not found in assistantExpressions`
      );
      report.allReferencesValid = false;
    }

    // Check if pose exists
    if (!assistantPoseIds.has(combo.pose)) {
      issues.push(
        `Pose "${combo.pose}" not found in assistantBodyPoses`
      );
      report.allReferencesValid = false;
    }

    if (issues.length > 0) {
      invalidCombos.push({
        id: combo.id,
        label: combo.label,
        issues,
      });
    }
  });

  report.invalidCombos = invalidCombos;

  // Check for duplicate expression IDs
  const expressionIdList = assistantExpressions.map((e) => e.id);
  const uniqueExpressionIds = new Set(expressionIdList);
  if (uniqueExpressionIds.size !== expressionIdList.length) {
    report.warnings.push('Duplicate expression IDs detected');
  }

  // Check for duplicate pose IDs
  const poseIdList = assistantBodyPoses.map((p) => p.id);
  const uniquePoseIds = new Set(poseIdList);
  if (uniquePoseIds.size !== poseIdList.length) {
    report.warnings.push('Duplicate pose IDs detected');
  }

  // Check for duplicate combo IDs
  const comboIdList = assistantReactionCombos.map((c) => c.id);
  const uniqueComboIds = new Set(comboIdList);
  if (uniqueComboIds.size !== comboIdList.length) {
    report.warnings.push('Duplicate combo IDs detected');
  }

  return report;
}

export function reportAssistantValidation(report: ValidationReport): void {
  if (import.meta.env.DEV) {
    console.group('🤖 Assistant System Validation');

    // Counts
    console.log('📊 Counts:');
    console.log(`   Expressions: ${report.expressionCount}/100 ${report.expressionCountValid ? '✅' : '❌'}`);
    console.log(`   Poses: ${report.poseCount}/100 ${report.poseCountValid ? '✅' : '❌'}`);
    console.log(`   Combos: ${report.comboCount}/100 ${report.comboCountValid ? '✅' : '❌'}`);

    // References
    console.log('🔗 References:');
    console.log(`   All valid: ${report.allReferencesValid ? '✅' : '❌'}`);
    if (report.invalidCombos.length > 0) {
      console.warn(`   Invalid combos: ${report.invalidCombos.length}`);
      report.invalidCombos.forEach((combo) => {
        console.warn(`      - ${combo.label} (${combo.id}):`, combo.issues);
      });
    }

    // Warnings
    if (report.warnings.length > 0) {
      console.warn('⚠️  Warnings:');
      report.warnings.forEach((warning) => {
        console.warn(`   - ${warning}`);
      });
    }

    // Errors
    if (report.errors.length > 0) {
      console.error('❌ Errors:');
      report.errors.forEach((error) => {
        console.error(`   - ${error}`);
      });
    }

    // Summary
    const isValid = report.expressionCountValid && report.poseCountValid && report.comboCountValid && report.allReferencesValid && report.errors.length === 0;
    console.log(`\n${isValid ? '✅ All systems operational!' : '❌ Validation failed!'}`);

    console.groupEnd();
  }
}

// Auto-validate on import in development
if (import.meta.env.DEV && typeof window !== 'undefined') {
  const report = validateAssistantSystem();
  reportAssistantValidation(report);
}

export default validateAssistantSystem;
