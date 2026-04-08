import SearchAutocomplete from './search-autocomplete';

interface SearchBarProps {
  onClose?: () => void;
}

export function SearchBar({ onClose }: SearchBarProps) {
  return <SearchAutocomplete onClose={onClose} />;
}

export default SearchBar;
