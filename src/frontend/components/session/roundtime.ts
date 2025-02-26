import { div } from "../../util/dom";
import { type FrontendSession as Session } from "../../session/index";

type RoundtimeEventDetail = {
  attrs: {
    value: number;
  };
};

export class Roundtime extends HTMLElement {
  roundtimeEnd: number;
  interval: NodeJS.Timeout;

  constructor(readonly session: Session) {
    super();

    session.bus.subscribeEvent<HTMLElement>("roundtime", (evt) => {
      if (this.interval) {
        clearInterval(this.interval);
      }

      const detail = evt.detail as unknown as RoundtimeEventDetail;
      const roundtimeEnd = detail.attrs.value;
      const currentTime = Math.floor(Date.now() / 1000);
      this.setRoundtime(roundtimeEnd, currentTime);

      this.interval = setInterval(this.update.bind(this), 1000);
    });
  }

  update() {
    const currentTime = Math.floor(Date.now() / 1000);
    this.setRoundtime(this.roundtimeEnd, currentTime);

    if (this.roundtimeEnd - currentTime <= 0) {
      clearInterval(this.interval);
      this.replaceChildren(...[]);
    }
  }

  setRoundtime(roundtimeEnd: number, currentTime: number) {
    this.roundtimeEnd = roundtimeEnd;
    const roundtime = this.roundtimeEnd - currentTime;

    const newChildren = [];
    for (let i = 0; i < roundtime; i++) {
      newChildren.push(div({}));
    }
    this.replaceChildren(...newChildren);

    // this.textContent = roundtime.toString();
  }
}

window.customElements.define("illthorn-roundtime", Roundtime);
