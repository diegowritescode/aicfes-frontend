import { useEffect, useState } from 'react';

/**
 * The figure shared by a group of questions (ADR 0038).
 *
 * The same as QuestionFigure, but drawn from the stimulus rather than
 * from one item: a passage or chart that several questions read is one
 * figure, fetched once from /api/figuras/estimulo/:id.svg. Drawn on the
 * server from a fixed set of templates, so a corrected template reaches
 * every learner without a new release.
 */
export function StimulusFigure({
  estimuloId,
  alt,
  className = '',
}: {
  estimuloId: string;
  alt?: string;
  className?: string;
}) {
  const [svg, setSvg] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let vigente = true;
    setSvg(null);
    setFallo(false);

    const base = import.meta.env.VITE_API_URL ?? '';
    fetch(`${base}/api/figuras/estimulo/${encodeURIComponent(estimuloId)}.svg`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((texto) => {
        if (!vigente) return;
        // Server-generated from fixed templates; not user content.
        setSvg(texto);
      })
      .catch(() => vigente && setFallo(true));

    return () => {
      vigente = false;
    };
  }, [estimuloId]);

  if (fallo) {
    return (
      <div className={`rounded-medio border border-fallo bg-fallo-suave p-4 text-sm text-texto-apagado ${className}`}>
        No se pudo cargar la figura compartida.
        {alt ? <span className="mt-1 block text-texto-apagado">{alt}</span> : null}
      </div>
    );
  }

  if (!svg) {
    return <div className={`h-48 animate-pulse rounded-medio bg-capa-alta ${className}`} aria-hidden />;
  }

  return (
    <figure className={`rounded-medio border border-linea bg-capa p-4 ${className}`}>
      <div
        className="mx-auto max-w-md [&>svg]:h-auto [&>svg]:w-full"
        role="img"
        aria-label={alt ?? 'Figura compartida por las preguntas'}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  );
}

export default StimulusFigure;
