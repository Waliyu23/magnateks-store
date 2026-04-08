import { ShieldCheck, ShoppingBag, Truck } from 'lucide-react';

const values = [
  {
    title: 'Trusted Selection',
    description:
      'We curate products across fashion, electronics, and home essentials with quality checks before listing.',
    icon: ShoppingBag,
  },
  {
    title: 'Reliable Delivery',
    description:
      'Fast delivery options in Accra and nationwide shipping to get your orders to you quickly and safely.',
    icon: Truck,
  },
  {
    title: 'Secure Payments',
    description:
      'Pay confidently with Mobile Money and card options backed by trusted payment gateways.',
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-gray-200 bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        <div className="container mx-auto px-4 py-16">
          <h1 className="max-w-3xl text-4xl font-bold text-gray-900 md:text-5xl">About Magnateks Store</h1>
          <p className="mt-4 max-w-3xl text-lg text-gray-600">
            Magnateks Store is a Ghana-focused online marketplace built to make everyday shopping
            simple, secure, and reliable.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="inline-flex rounded-lg bg-primary-100 p-3">
                  <Icon className="h-6 w-6 text-primary-600" />
                </div>
                <h2 className="mt-4 text-xl font-semibold text-gray-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">{item.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="container mx-auto grid gap-8 px-4 py-14 md:grid-cols-2">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Our Mission</h3>
            <p className="mt-3 text-gray-600">
              To give Ghanaian shoppers a modern commerce experience with fair pricing, dependable
              fulfillment, and great customer support.
            </p>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Our Promise</h3>
            <p className="mt-3 text-gray-600">
              We prioritize transparent pricing, accurate product information, and responsive
              support from checkout to delivery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
