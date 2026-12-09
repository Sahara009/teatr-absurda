import Image from "next/image";
import Link from "next/link";
import { DecoImg } from "@/components/Deco";
import { Sparkles } from "@/components/Sparkles";

export const metadata = { title: "О бренде" };

const VALUES = [
  { t: "Апсайклинг & ресайклинг", d: "Перерабатываем производственные ткани и текстиль: обрезки и остатки получают вторую жизнь на сцене." },
  { t: "Максимализм", d: "Театральные дизайнерские вещи: рюши, бархат, жемчуг и много характера." },
  { t: "Для вас лично", d: "Каждая вещь уникальна и сшита с любовью — с индивидуальным подходом к вашему аксессуару мечты." },
];

export default function About() {
  return (
    <>
      <section className="band phead circus ruffle has-spk">
        <Sparkles />
        <small>Знакомство за кулисами</small>
        <h1>О бренде</h1>
      </section>
      <section className="band about deco-host has-spk">
        <Sparkles preset="light" className="on-light" />
        <div className="wrap about-in">
          <div className="about-logo" data-reveal>
            <Image src="/brand/logo.png" alt="Театр Абсурда" width={566} height={442} />
            <DecoImg name="charm" className="about-charm" />
          </div>
          <div data-reveal>
            <h2>Театр, где абсурд — это норма</h2>
            <p>«Театр Абсурда» — это апсайклинг &amp; ресайклинг бренд аксессуаров и одежды, который занимается переработкой производственных тканей и текстиля.</p>
            <p>Бренд создаёт максималистичные театральные дизайнерские изделия — уникальные, сшитые с любовью и индивидуальным подходом к созданию вашего аксессуара мечты.</p>
          </div>
        </div>
      </section>
      <section className="band brown-band ruffle" style={{ ["--edge" as string]: "var(--brown)" }}>
        <div className="wrap">
          <h2 data-reveal>Три правила театра</h2>
          <div className="steps three">
            {VALUES.map((v) => (
              <div className="step" key={v.t} data-reveal><h3>{v.t}</h3><p>{v.d}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap gallery3">
          {["/products/p7.jpg", "/products/p5.jpg", "/products/p2.jpg"].map((src) => (
            <Image key={src} src={src} alt="" width={700} height={900} data-reveal sizes="(max-width:760px) 90vw, 400px" />
          ))}
        </div>
        <p style={{ textAlign: "center", marginTop: 28 }}><Link className="btn velvet" href="/catalog">Смотреть каталог</Link></p>
      </section>
    </>
  );
}
