const PROVIDERS = [
  { id: 'VK', label: 'VK ID', logo: 'VK', modifier: 'vk' },
  { id: 'Яндекс', label: 'Яндекс', logo: 'Я', modifier: 'ya' },
  { id: 'Google', label: 'Google', logo: 'G', modifier: 'google' },
] as const;

interface SocialButtonsProps {
  onSelect: (provider: string) => void;
}

export function SocialButtons({ onSelect }: SocialButtonsProps) {
  return (
    <div className="social-login" role="group" aria-label="Вход через соцсети">
      {PROVIDERS.map((provider) => (
        <button
          key={provider.id}
          className="social-btn"
          type="button"
          data-provider={provider.id}
          onClick={() => onSelect(provider.id)}
        >
          <span
            className={`social-btn__logo social-btn__logo--${provider.modifier}`}
            aria-hidden="true"
          >
            {provider.logo}
          </span>
          <span>{provider.label}</span>
        </button>
      ))}
    </div>
  );
}
