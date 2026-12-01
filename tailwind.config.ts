import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
		colors: {
			/* ----------------------------------------------------------
			   The design system, by role.

			   These names match `src/shared/ui/tokens.ts` and the app's
			   `tailwind.config.js`, so `bg-capa` means the same thing on
			   both platforms. `tokens.test.ts` fails if the values drift.

			   Written as `hsl(var(--x))` rather than as hex so a
			   primitive that reads `--capa` and a class that writes
			   `bg-capa` resolve to one value, not two.
			   ---------------------------------------------------------- */
			fondo: 'hsl(var(--fondo))',
			capa: 'hsl(var(--capa))',
			'capa-alta': 'hsl(var(--capa-alta))',
			linea: 'hsl(var(--linea))',
			'borde-control': 'hsl(var(--borde-control))',
			texto: 'hsl(var(--texto))',
			'texto-apagado': 'hsl(var(--texto-apagado))',
			acento: 'hsl(var(--acento))',
			'sobre-acento': 'hsl(var(--sobre-acento))',
			'acento-texto': 'hsl(var(--acento-texto))',
			'acento-suave': 'hsl(var(--acento-suave))',
			'luz-de-paso': 'hsl(var(--luz-de-paso))',
			ganado: 'hsl(var(--ganado))',
			'sobre-ganado': 'hsl(var(--sobre-ganado))',
			'ganado-suave': 'hsl(var(--ganado-suave))',
			fallo: 'hsl(var(--fallo))',
			'fallo-suave': 'hsl(var(--fallo-suave))',
			alerta: 'hsl(var(--alerta))',
			'alerta-suave': 'hsl(var(--alerta-suave))',
			foco: 'hsl(var(--foco))',

			/* One colour per exam area — `colorDeArea` in the token
			   file. Identities, not roles: a learner reads a chart by
			   recognising which bar is theirs, so these must not move
			   when the accent does. Surfaces only, never text. */
			area: {
				MAT: 'hsl(var(--area-MAT))',
				LC: 'hsl(var(--area-LC))',
				CN: 'hsl(var(--area-CN))',
				SOC: 'hsl(var(--area-SOC))',
				ING: 'hsl(var(--area-ING))'
			},

			/* The eight avatar colours — `colorAvatar` in the token
			   module. Written out rather than built from an index:
			   `bg-avatar-${n}` is a class Tailwind never sees in the
			   source and never compiles, so the tile would render
			   with no fill at all. That has already happened in this
			   repo with `h-control`, which resolved to nothing and
			   shipped a 16px button. */
			avatar: {
				'0': 'hsl(var(--avatar-0))',
				'1': 'hsl(var(--avatar-1))',
				'2': 'hsl(var(--avatar-2))',
				'3': 'hsl(var(--avatar-3))',
				'4': 'hsl(var(--avatar-4))',
				'5': 'hsl(var(--avatar-5))',
				'6': 'hsl(var(--avatar-6))',
				'7': 'hsl(var(--avatar-7))',
				'sin-nombre': 'hsl(var(--avatar-sin-nombre))',
				tinta: 'hsl(var(--avatar-tinta))'
			},

			/* ----------------------------------------------------------
			   The template's names, pointed at the tokens.

			   241 class uses across 28 files still spell these. Deleting
			   the names would leave those files colourless, so instead
			   every one is an alias: the app turns purple immediately and
			   the renaming happens per screen, with
			   `nombres-del-template.test.ts` counting what is left.

			   `cyan`, `lime` and `amber` collapse onto the three roles
			   the design system actually has. That the template needed
			   five accents and the system needs one is the whole point
			   of the redesign.
			   ---------------------------------------------------------- */
			brand: {
				DEFAULT: 'hsl(var(--acento))',
				bright: 'hsl(var(--acento))',
				soft: 'hsl(var(--acento-suave))',
				foreground: 'hsl(var(--sobre-acento))'
			},
			cyan: {
				DEFAULT: 'hsl(var(--acento))',
				light: 'hsl(var(--acento-suave))'
			},
			lime: { DEFAULT: 'hsl(var(--ganado))' },
			amber: { DEFAULT: 'hsl(var(--fallo))' },
			wash: 'hsl(var(--acento-suave))',
			ink: {
				DEFAULT: 'hsl(var(--texto))',
				soft: 'hsl(var(--texto-apagado))'
			},

			/* shadcn's primitives. Each one aliases a token in
			   `index.css`; none holds a colour of its own. */
			border: 'hsl(var(--border))',
			input: 'hsl(var(--input))',
			ring: 'hsl(var(--ring))',
			background: 'hsl(var(--background))',
			foreground: 'hsl(var(--foreground))',
			primary: {
				DEFAULT: 'hsl(var(--primary))',
				foreground: 'hsl(var(--primary-foreground))'
			},
			secondary: {
				DEFAULT: 'hsl(var(--secondary))',
				foreground: 'hsl(var(--secondary-foreground))'
			},
			destructive: {
				DEFAULT: 'hsl(var(--destructive))',
				foreground: 'hsl(var(--destructive-foreground))'
			},
			success: {
				DEFAULT: 'hsl(var(--success))',
				foreground: 'hsl(var(--success-foreground))'
			},
			warning: {
				DEFAULT: 'hsl(var(--warning))',
				foreground: 'hsl(var(--warning-foreground))'
			},
			muted: {
				DEFAULT: 'hsl(var(--muted))',
				foreground: 'hsl(var(--muted-foreground))'
			},
			accent: {
				DEFAULT: 'hsl(var(--accent))',
				foreground: 'hsl(var(--accent-foreground))'
			},
			popover: {
				DEFAULT: 'hsl(var(--popover))',
				foreground: 'hsl(var(--popover-foreground))'
			},
			card: {
				DEFAULT: 'hsl(var(--card))',
				foreground: 'hsl(var(--card-foreground))'
			},
			sidebar: {
				DEFAULT: 'hsl(var(--sidebar-background))',
				foreground: 'hsl(var(--sidebar-foreground))',
				primary: 'hsl(var(--sidebar-primary))',
				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
				accent: 'hsl(var(--sidebar-accent))',
				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
				border: 'hsl(var(--sidebar-border))',
				ring: 'hsl(var(--sidebar-ring))'
			}
		},
  		/* `radio` in the token file: 12 / 16 / 20, and a pill. The
  		   template's `calc(--radius - 2px)` produced three values two
  		   pixels apart that nobody could tell apart. */
  		borderRadius: {
  			chico: '0.75rem',
  			medio: '1rem',
  			tarjeta: '1.25rem',
  			pildora: '9999px',
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 4px)',
  			sm: 'calc(var(--radius) - 8px)'
  		},
  		/* `control` in the token file. Nothing touchable is smaller
  		   than 44px, and a column of reading text stops at 560.

  		   `height` and `width` as well as `minHeight`: a square
  		   icon button needs `h-control w-control`, and without
  		   these the classes resolve to nothing. That shipped — the
  		   exam's exit button declared them and measured 16×16 on a
  		   phone, found by measuring the page rather than reading
  		   it. */
  		minHeight: {
  			control: '44px',
  			boton: '56px',
  			opcion: '60px'
  		},
  		height: {
  			control: '44px',
  			boton: '56px'
  		},
  		width: {
  			control: '44px'
  		},
  		maxWidth: {
  			/* The app's column cap, used inline for a paragraph inside
  			   a wider page. Stays 560: it is a paragraph measure. */
  			lectura: '560px',
  			/* The two page widths. `anchoDePagina` in tokens.ts says
  			   what each is for, and a test pins these to it. */
  			'pagina-lectura': '720px',
  			'pagina-rejilla': '1200px'
  		},
  		padding: {
  			riel: '248px'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		},
  		boxShadow: {
  			'2xs': 'var(--shadow-2xs)',
  			xs: 'var(--shadow-xs)',
  			sm: 'var(--shadow-sm)',
  			md: 'var(--shadow-md)',
  			lg: 'var(--shadow-lg)',
  			xl: 'var(--shadow-xl)',
  			'2xl': 'var(--shadow-2xl)'
  		},
  		fontFamily: {
  			sans: [
  				'Inter Variable',
  				'Inter',
  				'ui-sans-serif',
  				'system-ui',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Segoe UI',
  				'Roboto',
  				'sans-serif'
  			],
  			/* Headings and the mark. It used to be «the mark, and only
  			   the mark», which left every heading in the app set in
  			   Inter — the same face as the body text, so a screen had
  			   no typographic hierarchy at all and read flat. The
  			   landing sets its headings in Nunito; this is the app
  			   catching up to it. */
  			marca: [
  				'Nunito Variable',
  				'Nunito',
  				'Inter',
  				'ui-sans-serif',
  				'system-ui',
  				'sans-serif'
  			],
  			mono: [
  				'JetBrains Mono Variable',
  				'JetBrains Mono',
  				'ui-monospace',
  				'SFMono-Regular',
  				'Menlo',
  				'monospace'
  			]
  		}
  	}
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
