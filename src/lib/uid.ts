export function uid(): string {
	// modern browsers: crypto.randomUUID exists
	if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
		return crypto.randomUUID();
	}
	// fallback
	return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
