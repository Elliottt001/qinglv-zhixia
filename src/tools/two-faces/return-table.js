function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

function detail(className) {
  const el = element('span', className);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

export function createTableau({still = false} = {}) {
  const root = element('div', 'tf-table tf-return-table');
  root.classList.toggle('tf-desk-still', still);
  const silk = detail('tf-desk-silk');
  const letter = element('div', 'tf-old-letter');
  letter.setAttribute('aria-label','折好的旧信');letter.append(detail('tf-paper-corner'));
  const lamp = detail('tf-lamp');
  lamp.append(detail('tf-oil-well'), detail('tf-lamp-flame'));

  const scroll = element('button', 'tf-hover-scroll');
  scroll.type = 'button';
  scroll.disabled = true;
  scroll.setAttribute('aria-hidden', 'true');
  scroll.setAttribute('aria-label', '伸手触卷');
  const leaf = detail('tf-loose-leaf');
  leaf.append(detail('tf-first-fold'));
  const roll = detail('tf-wound-silk');
  scroll.append(leaf, detail('tf-scroll-spindle'), roll, detail('tf-ink-mark'));
  root.append(silk, letter, lamp, scroll);

  function mountFace(face) {
    root.querySelector('.tf-mounted-face')?.remove();
    scroll.hidden = true;
    const mounting = element('div', 'tf-mounted-face');
    mounting.append(face);
    root.append(mounting);
    return mounting;
  }

  return {root, desk: root, scroll, mountFace};
}
