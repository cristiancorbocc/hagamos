import { useId } from 'react';

export interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface ChoiceGroupProps<T extends string> {
  legend: string;
  name: string;
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
  description?: string;
  legendClassName?: string;
  /** 'chips': opciones compactas en línea (selector de una pantalla). */
  variant?: 'cards' | 'chips';
}

/** Radio buttons nativos con forma de tarjeta: teclado y lector de pantalla gratis. */
export function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  choices,
  onChange,
  description,
  legendClassName = 'choice-legend',
  variant = 'cards',
}: ChoiceGroupProps<T>) {
  const descId = useId();
  return (
    <fieldset className="choice-group" aria-describedby={description ? descId : undefined}>
      <legend className={legendClassName}>{legend}</legend>
      {description && (
        <p id={descId} className="choice-description">
          {description}
        </p>
      )}
      <div className={variant === 'chips' ? 'choice-options choice-options--chips' : 'choice-options'}>
        {choices.map((choice) => {
          const id = `${name}-${choice.value}`;
          return (
            <div className="choice" key={choice.value}>
              <input
                type="radio"
                id={id}
                name={name}
                value={choice.value}
                checked={value === choice.value}
                onChange={() => onChange(choice.value)}
              />
              <label htmlFor={id}>
                <span className="choice-label">{choice.label}</span>
                {choice.hint && <span className="choice-hint">{choice.hint}</span>}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
