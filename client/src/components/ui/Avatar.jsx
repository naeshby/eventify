export default function Avatar({ name = '', photoUrl = '', size = 'md' }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg' };
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover border-2 border-brand-700`}
      />
    );
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-brand-700 border-2 border-brand-600 flex items-center justify-center font-bold text-brand-100`}>
      {initials}
    </div>
  );
}
