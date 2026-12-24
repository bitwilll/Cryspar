import { Fragment } from "react";
import { hope } from "@/content";
import { Horizon } from "./Horizon";
import css from "./Horizon.module.css";
import { HopeMarks } from "./parts";

/** The eight moments, and the horizon they moved. The words are the server's; the light is the visitor's. */
export function LineSection() {
  const { anchor, title, lede, control, moments } = hope.line;

  return (
    <Horizon
      id={anchor}
      title={title}
      lede={lede}
      control={control}
      stops={moments.map(({ id, year, stop, was }) => ({ id, year, stop, was }))}
    >
      {moments.map((moment) => (
        <Fragment key={moment.id}>
          <h3 className={css.when}>
            {moment.year}
            <span className="sr-only">: {moment.stop.toLowerCase()}</span>
          </h3>
          <p className={css.was}>{moment.was}</p>
          <p className={css.happened}>
            {moment.happened}
            <HopeMarks ids={moment.happenedSourceIds} />
          </p>
          <p className={css.now}>
            {moment.now}
            {moment.nowSourceIds ? <HopeMarks ids={moment.nowSourceIds} /> : null}
          </p>
        </Fragment>
      ))}
    </Horizon>
  );
}
