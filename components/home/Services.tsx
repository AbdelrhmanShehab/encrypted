import Image from "next/image";

const services = [
  { lead: "Exclusive Collections;", text: "Shop unique and exclusive fashion designed in-house by Encrypted, all in one place." },
  { lead: "Custom Modeling;", text: "Choose a model that matches your body type to see how clothes fit before you buy." },
  { lead: "Personalized Recommendations;", text: "Get tailored style suggestions based on your preferences and our latest drops." },
];

export default function Services() {
  return (
    <section id="services" className="site-container relative overflow-hidden py-16 md:py-24" aria-label="Our services">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
        <div>
          <h2 className="section-title">Our Services</h2>
          <ul className="mt-8 space-y-7 text-sm leading-7 text-bone/85 md:mt-10 md:space-y-9 md:text-base md:leading-8">
            {services.map(s => (
              <li key={s.lead} className="border-l-2 border-[#00f23a]/60 pl-4">
                <b className="font-semibold text-[#00f23a]">{s.lead}</b>{" "}
                {s.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="relative mx-auto aspect-square w-[82%] md:mt-10">
            <div className="absolute inset-0 rounded-full bg-[#00f23a] shadow-[0_0_120px_rgba(0,242,58,.3)]" />
            <Image src="/services-cutout.png" alt="Encrypted menswear model" width={946} height={1335} sizes="(max-width: 768px) 70vw, 32vw" className="absolute bottom-[-4%] left-1/2 z-10 h-[112%] w-auto max-w-none -translate-x-1/2" priority={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
