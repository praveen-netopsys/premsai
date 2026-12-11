interface Props {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export function SeaestaLogo({ variant = 'dark', size = 'md' }: Props) {
  const isLight = variant === 'light';
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        className={`${dim} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="24" cy="21" r="11" fill="#E8B959" />
        <path
          d="M6 27C11 23 16 23 22 26C28 29 34 29 42 24C39 34 32 41 24 41C14 41 7 35 6 27Z"
          fill="#22A6B3"
        />
        <path
          d="M8 32C14 29 20 29 26 32C31 34 36 34 40 31C37 38 31 42 24 42C16 42 10 38 8 32Z"
          fill="#157A8C"
        />
      </svg>
      <div className="leading-none">
        <span
          className={`font-display font-bold tracking-wider ${
            size === 'sm' ? 'text-xl' : 'text-2xl'
          } ${isLight ? 'text-white' : 'text-navy-800'}`}
        >
          SEAESTA
        </span>
        <span
          className={`block text-[10px] font-medium tracking-[0.06em] mt-0.5 ${
            isLight ? 'text-sand-200' : 'text-teal-600'
          }`}
        >
          Stays • Holidays • More
        </span>
      </div>
    </div>
  );
}
