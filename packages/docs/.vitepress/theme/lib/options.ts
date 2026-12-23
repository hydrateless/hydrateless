import type { EnhancerOptions } from '../../data/options.data';

/** An enhancer's options as rows for `ApiTable`. */
export const optionRows = (enhancer: EnhancerOptions) =>
  enhancer.options.map((option) => ({
    ...option,
    value: option.default,
    // The default has its own column, so the comment needn't repeat it.
    description:
      option.description.replace(/\s*Defaults to `[^`]+`\./, '') +
      (option.attribute ? ` Markup: \`${option.attribute}\`.` : ''),
  }));
