interface CheckboxGroupProps<Value extends string> {
  label: string;
  options: { value: Value; label: string }[];
  values: Value[];
  onChange: (values: Value[]) => void;
}

export function CheckboxGroup<Value extends string>({ label, options, values, onChange }: CheckboxGroupProps<Value>) {
  function toggle(value: Value, isChecked: boolean) {
    onChange(isChecked ? [...values, value] : values.filter((otherValue) => otherValue !== value));
  }

  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{label}</legend>
      <div className="grid grid-cols-1 gap-x-4 min-[24rem]:grid-cols-2">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-11 items-center gap-2 lg:min-h-8">
            <input
              type="checkbox"
              checked={values.includes(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
              className="size-5 shrink-0 accent-brand lg:size-4"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
