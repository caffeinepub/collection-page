import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { useGetServices } from "../hooks/useQueries";

const SAMPLE_SERVICES = [
  {
    id: 1n,
    order: 1n,
    name: "Brand Strategy",
    description:
      "Comprehensive brand identity development including visual language, messaging framework, and market positioning to set your business apart.",
    price: "$2,400",
  },
  {
    id: 2n,
    order: 2n,
    name: "UI/UX Design",
    description:
      "User-centered interface design grounded in research and best practices. From wireframes to polished high-fidelity prototypes.",
    price: "$3,800",
  },
  {
    id: 3n,
    order: 3n,
    name: "Web Development",
    description:
      "Full-stack web application development using modern technologies. Clean code, fast performance, and seamless deployment.",
    price: "$5,500",
  },
];

const SKELETON_KEYS = ["svc-sk-1", "svc-sk-2", "svc-sk-3"];

export default function ServicesSection() {
  const { data: services, isLoading } = useGetServices();

  const displayServices =
    services && services.length > 0 ? services : SAMPLE_SERVICES;

  return (
    <section id="services" className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h2 className="font-display text-4xl font-normal text-foreground mb-3">
            Services
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl">
            Professional services tailored to help your business grow and
            succeed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? SKELETON_KEYS.map((k) => (
                <div
                  key={k}
                  className="rounded-lg border border-border p-6 space-y-4"
                >
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-8 w-24 mt-4" />
                </div>
              ))
            : displayServices.map((service, idx) => (
                <motion.div
                  key={String(service.id)}
                  data-ocid={`services.item.${idx + 1}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="group rounded-lg border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col"
                >
                  <h3 className="font-semibold text-lg text-foreground mb-2">
                    {service.name}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                    {service.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-border">
                    <Badge
                      variant="secondary"
                      className="text-base font-semibold px-3 py-1 bg-foreground text-primary-foreground"
                    >
                      {service.price}
                    </Badge>
                  </div>
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
}
