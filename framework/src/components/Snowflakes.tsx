const FLAKES = ['❄', '❄', '❅', '❄', '❅', '❄', '❄', '❅', '❄', '❅', '❄', '❄'] as const;

export function Snowflakes() {
  return (
    <div className="snowflakes" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span key={index}>{flake}</span>
      ))}
    </div>
  );
}
