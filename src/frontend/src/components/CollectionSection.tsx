import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { useGetCollectionItems } from "../hooks/useQueries";

const SAMPLE_ITEMS = [
  {
    id: 1n,
    order: 1n,
    name: "Web Design Excellence",
    description:
      "A curated showcase of modern web design practices and user experience patterns.",
    imageUrl: "/assets/generated/collection-web-design.dim_800x600.jpg",
  },
  {
    id: 2n,
    order: 2n,
    name: "Abstract Geometry",
    description:
      "Geometric exploration in deep indigo and gold — a study in form and negative space.",
    imageUrl: "/assets/generated/collection-artwork-1.dim_800x600.jpg",
  },
  {
    id: 3n,
    order: 3n,
    name: "Artisan Ceramics",
    description:
      "Handcrafted ceramic pieces with natural earth tones and organic textures.",
    imageUrl: "/assets/generated/collection-ceramics.dim_800x600.jpg",
  },
];

const SKELETON_KEYS = ["col-sk-1", "col-sk-2", "col-sk-3"];

export default function CollectionSection() {
  const { data: items, isLoading } = useGetCollectionItems();

  const displayItems = items && items.length > 0 ? items : SAMPLE_ITEMS;

  return (
    <section id="collection" className="py-20 px-6 bg-secondary">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h2 className="font-display text-4xl font-normal text-foreground mb-3">
            Collection
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl">
            A curated selection of works and projects that showcase our creative
            vision.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? SKELETON_KEYS.map((k) => (
                <div
                  key={k}
                  className="rounded-lg overflow-hidden border border-border bg-card"
                >
                  <Skeleton className="w-full aspect-[4/3]" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              ))
            : displayItems.map((item, idx) => (
                <motion.div
                  key={String(item.id)}
                  data-ocid={`collection.item.${idx + 1}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="group rounded-lg overflow-hidden border border-border bg-card shadow-card hover:shadow-card-hover transition-all duration-200"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-foreground mb-1.5">
                      {item.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
        </div>

        {!isLoading && displayItems.length === 0 && (
          <div
            data-ocid="collection.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <p className="text-lg">No collection items yet.</p>
            <p className="text-sm mt-1">Add items through the admin panel.</p>
          </div>
        )}
      </div>
    </section>
  );
}
