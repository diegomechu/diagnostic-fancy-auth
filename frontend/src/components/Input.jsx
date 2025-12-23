function Input({
  id,
  name,
  type = 'text',
  label,
  value,
  onChange,
  placeholder = '',
  required = false,
  autoComplete,
  className = ''
}) {
  const baseClasses = 'mt-1 appearance-none relative block w-full px-3 py-2 border border-accent-dark placeholder-accent-dark text-primary-dark rounded-md focus:outline-none focus:ring-primary-medium focus:border-primary-medium focus:z-10 sm:text-sm'
  
  return (
    <div>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-primary-dark">
          {label}
        </label>
      )}
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className={`${baseClasses} ${className}`}
      />
    </div>
  )
}

export default Input

