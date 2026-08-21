interface SearchBarProps {
  value: string
  onChange: (query: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search Pokemon by name..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid="search-input"
      />
    </div>
  )
}
