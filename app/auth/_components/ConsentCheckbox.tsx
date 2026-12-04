"use client";

import { useState } from "react";
import Icon from "../../_components/Icon";

export default function ConsentCheckbox() {
  const [checked, setChecked] = useState(true);

  return (
    <label className="mb-[24px] flex cursor-pointer items-start gap-3 rounded-[14px] bg-consent-bg px-4 py-[14px]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
        className="sr-only"
      />
      <span className="mt-px flex size-6 shrink-0 items-center justify-center rounded-[8px] bg-consent-check">
        {checked && (
          <Icon className="size-[15px]" stroke="#fff" strokeWidth={3}>
            <polyline points="20 6 9 17 4 12" />
          </Icon>
        )}
      </span>
      <span className="text-[14px] leading-[1.45] text-consent-ink">
        Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de
        la app.
      </span>
    </label>
  );
}
