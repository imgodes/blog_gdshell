import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import theme from './theme.module.css';
import styles from './styles.module.css';

/*
 * Slides no meio do texto:
 *
 *   <Slides label="Do sinal elétrico ao 0 e 1">
 *     <Slide title="Primeiro">Markdown normal, com ou sem animação.</Slide>
 *     <Slide title="Segundo">...</Slide>
 *   </Slides>
 *
 * A faixa é uma rolagem horizontal com encaixe: arrastar com o dedo funciona sozinho e o texto todo
 * está no HTML, mesmo sem JavaScript. No desktop a altura é a do maior slide, para os botões não
 * mudarem de lugar. No celular ela acompanha o slide atual.
 *
 * Cada slide é um mdx/Slide.astro, sem JavaScript. Aqui eles são achados pelo data-slide.
 */
export default function Slides({label, children}) {
  const root = useRef(null);
  const track = useRef(null);
  const [titles, setTitles] = useState([]);
  const [current, setCurrent] = useState(0);
  const last = titles.length - 1;

  useEffect(() => {
    const element = track.current;
    const slides = [...element.querySelectorAll('[data-slide]')];
    setTitles(slides.map((slide) => slide.dataset.slide));

    // Só depois que a rolagem para, senão os slides do caminho piscam no indicador.
    let timer;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setCurrent(Math.round(element.scrollLeft / element.clientWidth)), 120);
    };
    element.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      clearTimeout(timer);
      element.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const slide = track.current.querySelectorAll('[data-slide]')[current];
    if (!slide) return undefined;
    const observer = new ResizeObserver(() => {
      track.current?.style.setProperty('--slide-height', `${slide.offsetHeight}px`);
    });
    observer.observe(slide);
    return () => observer.disconnect();
  }, [current]);

  const goTo = (index) => {
    if (index < 0 || index > last) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduced ? 'auto' : 'smooth';
    track.current.scrollTo({left: index * track.current.clientWidth, behavior});
    // Se o leitor desceu até os botões, volta ao começo do slide.
    if (root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({block: 'start', behavior});
    setCurrent(index);
  };

  return (
    <div ref={root} className={clsx(theme.theme, styles.root)} role="group" aria-label={label}>
      <div ref={track} className={styles.track} tabIndex={0} role="group" aria-label="Conteúdo dos slides">
        {children}
      </div>

      <div className={styles.bar}>
        <button type="button" className={styles.button} aria-disabled={current === 0} onClick={() => goTo(current - 1)}>
          Voltar
        </button>
        <div className={styles.markers}>
          {titles.map((title, index) => (
            <button
              key={title}
              type="button"
              className={styles.marker}
              title={title}
              aria-label={`Slide ${index + 1} de ${titles.length}: ${title}`}
              aria-current={index === current ? 'true' : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className={clsx(styles.button, styles.primary)}
          aria-disabled={titles.length > 0 && current === last}
          onClick={() => goTo(current + 1)}
        >
          Avançar
        </button>
      </div>
    </div>
  );
}
