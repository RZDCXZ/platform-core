import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

export type ThemeItemProps = HTMLAttributes<HTMLDivElement> & {
  dataTheme: string;
  selected?: boolean;
};

function ThemeItem({
  selected,
  children,
  dataTheme,
  className,
  ...props
}: ThemeItemProps) {
  const classes = cn(
    className,
    "ui-border-base-content/20 hover:ui-border-base-content/40 ui-outline-base-content ui-overflow-hidden ui-rounded-lg ui-border ui-outline-2 ui-outline-offset-2",
    {
      outline: selected,
    },
  );

  return (
    <div {...props} className={classes} data-theme={dataTheme}>
      <div className="ui-w-full ui-cursor-pointer ui-bg-base-100 ui-text-base-content">
        <div className="ui-grid ui-grid-cols-5 ui-grid-rows-3">
          <div className="ui-col-start-1 ui-row-span-2 ui-row-start-1 ui-bg-base-200" />
          <div className="ui-col-start-1 ui-row-start-3 ui-bg-base-300" />
          <div className="ui-col-span-4 ui-col-start-2 ui-row-span-3 ui-row-start-1 ui-flex ui-flex-col ui-gap-1 ui-bg-base-100 ui-p-2">
            <div className="ui-font-bold">{dataTheme}</div>
            <div className="ui-flex ui-flex-wrap ui-gap-1">
              <div className="ui-flex ui-aspect-square ui-w-5 ui-items-center ui-justify-center ui-rounded ui-bg-primary lg:ui-w-6">
                <div className="ui-text-sm ui-font-bold ui-text-primary-content">
                  A
                </div>
              </div>

              <div className="ui-flex ui-aspect-square ui-w-5 ui-items-center ui-justify-center ui-rounded ui-bg-secondary lg:ui-w-6">
                <div className="ui-text-sm ui-font-bold ui-text-primary-content">
                  A
                </div>
              </div>

              <div className="ui-flex ui-aspect-square ui-w-5 ui-items-center ui-justify-center ui-rounded ui-bg-accent lg:ui-w-6">
                <div className="ui-text-sm ui-font-bold ui-text-primary-content">
                  A
                </div>
              </div>

              <div className="ui-flex ui-aspect-square ui-w-5 ui-items-center ui-justify-center ui-rounded ui-bg-neutral lg:ui-w-6">
                <div className="ui-text-sm ui-font-bold ui-text-primary-content">
                  A
                </div>
              </div>
            </div>
            {children ? <div className="ui-my-2">{children}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ThemeItem;
