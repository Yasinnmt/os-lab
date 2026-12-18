import {
  ALL_ALLOCATION_ALGORITHMS,
  ALL_PAGE_REPLACEMENT_ALGORITHMS,
  type ContiguousAllocationConfig,
  type MemoryValidationError,
  type MemoryValidationResult,
  type PageReplacementConfig,
} from '@/core/memory/types';

export const MIN_FRAME_COUNT = 1;
export const MAX_FRAME_COUNT = 10;
export const MAX_REFERENCE_LENGTH = 100;

export const MIN_TOTAL_MEMORY = 16;
export const MAX_TOTAL_MEMORY = 65536;

function isIntegerInRange(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && Number.isInteger(value) && value >= min && value <= max;
}

/**
 * Parses a comma- or whitespace-separated page reference string into non-negative integers.
 */
export function parseReferenceString(raw: string): {
  pages: number[];
  errors: MemoryValidationError[];
} {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      pages: [],
      errors: [
        {
          field: 'referenceString',
          message: 'Page reference string cannot be empty.',
        },
      ],
    };
  }

  const tokens = trimmed.split(/[\s,]+/).filter((t) => t.length > 0);
  const pages: number[] = [];
  const errors: MemoryValidationError[] = [];

  if (tokens.length > MAX_REFERENCE_LENGTH) {
    errors.push({
      field: 'referenceString',
      message: `Reference string cannot exceed ${MAX_REFERENCE_LENGTH} page references.`,
    });
  }

  tokens.forEach((token, index) => {
    if (!/^-?\d+$/.test(token)) {
      errors.push({
        field: 'referenceString',
        message: `Invalid page token "${token}" at position ${index + 1}. Must be a non-negative integer.`,
        index,
      });
      return;
    }

    const parsed = Number.parseInt(token, 10);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      errors.push({
        field: 'referenceString',
        message: `Page number "${token}" at position ${index + 1} cannot be negative.`,
        index,
      });
      return;
    }

    pages.push(parsed);
  });

  return { pages, errors };
}

/**
 * Validates Page Replacement configuration without mutating inputs.
 */
export function validatePageReplacementInput(
  config: PageReplacementConfig
): MemoryValidationResult {
  const errors: MemoryValidationError[] = [];

  if (!ALL_PAGE_REPLACEMENT_ALGORITHMS.includes(config.algorithm)) {
    errors.push({
      field: 'algorithm',
      message: `Unsupported page replacement algorithm "${String(config.algorithm)}".`,
    });
  }

  if (!isIntegerInRange(config.frameCount, MIN_FRAME_COUNT, MAX_FRAME_COUNT)) {
    errors.push({
      field: 'frameCount',
      message: `Frame count must be an integer between ${MIN_FRAME_COUNT} and ${MAX_FRAME_COUNT}.`,
    });
  }

  if (config.referenceString.length === 0) {
    errors.push({
      field: 'referenceString',
      message: 'Reference string must contain at least one page number.',
    });
  } else {
    if (config.referenceString.length > MAX_REFERENCE_LENGTH) {
      errors.push({
        field: 'referenceString',
        message: `Reference string cannot exceed ${MAX_REFERENCE_LENGTH} entries.`,
      });
    }

    config.referenceString.forEach((page, index) => {
      if (!Number.isFinite(page) || !Number.isInteger(page)) {
        errors.push({
          field: 'referenceString',
          message: `Page at index ${index} must be an integer.`,
          index,
        });
      } else if (page < 0) {
        errors.push({
          field: 'referenceString',
          message: `Page number ${page} at index ${index} cannot be negative.`,
          index,
        });
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates Contiguous Memory Allocation configuration without mutating inputs.
 */
export function validateContiguousAllocationInput(
  config: ContiguousAllocationConfig
): MemoryValidationResult {
  const errors: MemoryValidationError[] = [];

  if (!ALL_ALLOCATION_ALGORITHMS.includes(config.algorithm)) {
    errors.push({
      field: 'algorithm',
      message: `Unsupported allocation algorithm "${String(config.algorithm)}".`,
    });
  }

  if (!isIntegerInRange(config.totalMemory, MIN_TOTAL_MEMORY, MAX_TOTAL_MEMORY)) {
    errors.push({
      field: 'totalMemory',
      message: `Total memory size must be an integer between ${MIN_TOTAL_MEMORY} and ${MAX_TOTAL_MEMORY}.`,
    });
  }

  if (config.operations.length === 0) {
    errors.push({
      field: 'operations',
      message: 'Allocation workload must contain at least one operation.',
    });
  } else {
    config.operations.forEach((op, index) => {
      if (op.type === 'ALLOCATE') {
        if (op.pid.trim().length === 0) {
          errors.push({
            field: 'operations',
            message: `Operation #${index + 1} (ALLOCATE) requires a non-empty PID.`,
            index,
          });
        }
        if (!Number.isFinite(op.size) || !Number.isInteger(op.size) || op.size <= 0) {
          errors.push({
            field: 'operations',
            message: `Operation #${index + 1} (${op.pid || 'ALLOCATE'}) size must be a positive integer.`,
            index,
          });
        } else if (
          Number.isFinite(config.totalMemory) &&
          config.totalMemory >= MIN_TOTAL_MEMORY &&
          op.size > config.totalMemory
        ) {
          errors.push({
            field: 'operations',
            message: `Operation #${index + 1} (${op.pid || 'ALLOCATE'}) requests ${op.size}, which exceeds total memory (${config.totalMemory}).`,
            index,
          });
        }
      } else if (op.type === 'DEALLOCATE') {
        if (op.pid.trim().length === 0) {
          errors.push({
            field: 'operations',
            message: `Operation #${index + 1} (DEALLOCATE) requires a non-empty PID.`,
            index,
          });
        }
      } else if (op.type !== 'COMPACT') {
        errors.push({
          field: 'operations',
          message: `Operation #${index + 1} has an unknown operation type.`,
          index,
        });
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
