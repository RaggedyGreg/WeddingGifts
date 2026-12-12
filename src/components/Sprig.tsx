type SprigProps = {
  className?: string;
};

export function Sprig({ className = "mx-auto text-leaf" }: SprigProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 45"
      className={`h-10 w-16 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M9 36C27 34 43 25 63 9M24 32Q13 29 14 19Q24 20 24 32M32 28Q23 18 28 12Q36 19 32 28M42 23Q36 12 42 6Q48 14 42 23M51 18Q55 7 66 7Q64 17 51 18M36 27Q46 27 54 31Q44 37 36 27M24 32Q32 35 37 40Q25 43 24 32M46 21Q56 19 64 23Q54 29 46 21" />
    </svg>
  );
}
