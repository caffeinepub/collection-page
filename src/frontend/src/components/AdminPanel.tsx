import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Service } from "../backend";
import {
  useAddCollectionItem,
  useAddService,
  useDeleteCollectionItem,
  useDeleteService,
  useGetCollectionItems,
  useGetServices,
  useUpdateCollectionItem,
  useUpdateService,
} from "../hooks/useQueries";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// Extended type matching updated backend shape
interface CustomerItem {
  id: bigint;
  order: bigint;
  name: string;
  mobile: string;
  collectionDay: string;
  imageUrl: string;
  description: string;
}

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
}

interface ServiceFormData {
  name: string;
  description: string;
  price: string;
}

interface CollectionFormData {
  name: string;
  mobile: string;
  collectionDay: string;
}

const emptyServiceForm: ServiceFormData = {
  name: "",
  description: "",
  price: "",
};
const emptyCollectionForm: CollectionFormData = {
  name: "",
  mobile: "",
  collectionDay: "",
};

export default function AdminPanel({ open, onClose }: AdminPanelProps) {
  // Services state
  const { data: services = [] } = useGetServices();
  const addService = useAddService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] =
    useState<ServiceFormData>(emptyServiceForm);

  // Collection state
  const { data: rawCollectionItems = [] } = useGetCollectionItems();
  const collectionItems = rawCollectionItems as unknown as CustomerItem[];
  const addItem = useAddCollectionItem();
  const updateItem = useUpdateCollectionItem();
  const deleteItem = useDeleteCollectionItem();
  const [editingItem, setEditingItem] = useState<CustomerItem | null>(null);
  const [collectionForm, setCollectionForm] =
    useState<CollectionFormData>(emptyCollectionForm);

  // Service handlers
  const startEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description,
      price: service.price,
    });
  };

  const cancelEditService = () => {
    setEditingService(null);
    setServiceForm(emptyServiceForm);
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name.trim() || !serviceForm.price.trim()) return;
    try {
      if (editingService) {
        await updateService.mutateAsync({ ...editingService, ...serviceForm });
        toast.success("Service updated");
      } else {
        await addService.mutateAsync(serviceForm);
        toast.success("Service added");
      }
      cancelEditService();
    } catch {
      toast.error("Failed to save service");
    }
  };

  const handleDeleteService = async (id: bigint) => {
    if (!confirm("Delete this service?")) return;
    try {
      await deleteService.mutateAsync(id);
      toast.success("Service deleted");
    } catch {
      toast.error("Failed to delete service");
    }
  };

  // Collection handlers
  const startEditItem = (item: CustomerItem) => {
    setEditingItem(item);
    setCollectionForm({
      name: item.name,
      mobile: item.mobile,
      collectionDay: item.collectionDay,
    });
  };

  const cancelEditItem = () => {
    setEditingItem(null);
    setCollectionForm(emptyCollectionForm);
  };

  const handleCollectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !collectionForm.name.trim() ||
      !collectionForm.mobile.trim() ||
      !collectionForm.collectionDay.trim()
    )
      return;
    try {
      if (editingItem) {
        await updateItem.mutateAsync({
          ...editingItem,
          name: collectionForm.name,
          ...({
            mobile: collectionForm.mobile,
            collectionDay: collectionForm.collectionDay,
          } as object),
        } as Parameters<typeof updateItem.mutateAsync>[0]);
        toast.success("Item updated");
      } else {
        await addItem.mutateAsync({
          name: collectionForm.name,
          description: "",
          imageUrl: "",
          ...({
            mobile: collectionForm.mobile,
            collectionDay: collectionForm.collectionDay,
          } as object),
        } as Parameters<typeof addItem.mutateAsync>[0]);
        toast.success("Item added");
      }
      cancelEditItem();
    } catch {
      toast.error("Failed to save item");
    }
  };

  const handleDeleteItem = async (id: bigint) => {
    if (!confirm("Delete this collection item?")) return;
    try {
      await deleteItem.mutateAsync(id);
      toast.success("Item deleted");
    } catch {
      toast.error("Failed to delete item");
    }
  };

  const isServiceSaving = addService.isPending || updateService.isPending;
  const isItemSaving = addItem.isPending || updateItem.isPending;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            data-ocid="admin.panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-background shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <h2 className="font-display text-xl font-normal">Admin Panel</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                data-ocid="admin.close_button"
              >
                <X size={18} />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <Tabs defaultValue="services" className="h-full">
                <TabsList className="w-full rounded-none border-b border-border bg-transparent px-6 h-11">
                  <TabsTrigger
                    value="services"
                    data-ocid="admin.services.tab"
                    className="flex-1"
                  >
                    Services
                  </TabsTrigger>
                  <TabsTrigger
                    value="collection"
                    data-ocid="admin.collection.tab"
                    className="flex-1"
                  >
                    Collection
                  </TabsTrigger>
                </TabsList>

                {/* Services Tab */}
                <TabsContent value="services" className="p-6 space-y-6 mt-0">
                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-4">
                      {editingService ? "Edit Service" : "Add Service"}
                    </h3>
                    <form onSubmit={handleServiceSubmit} className="space-y-3">
                      <div>
                        <Label htmlFor="svc-name">Name *</Label>
                        <Input
                          id="svc-name"
                          data-ocid="admin.service.name.input"
                          value={serviceForm.name}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Service name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="svc-desc">Description</Label>
                        <Textarea
                          id="svc-desc"
                          data-ocid="admin.service.description.textarea"
                          value={serviceForm.description}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Service description"
                          rows={3}
                        />
                      </div>
                      <div>
                        <Label htmlFor="svc-price">Price *</Label>
                        <Input
                          id="svc-price"
                          data-ocid="admin.service.price.input"
                          value={serviceForm.price}
                          onChange={(e) =>
                            setServiceForm((p) => ({
                              ...p,
                              price: e.target.value,
                            }))
                          }
                          placeholder="e.g. $1,200"
                          required
                        />
                      </div>
                      <div className="flex gap-2 pt-1">
                        <Button
                          type="submit"
                          disabled={isServiceSaving}
                          data-ocid="admin.service.submit_button"
                          className="flex-1"
                        >
                          {isServiceSaving ? (
                            <>
                              <Loader2
                                size={14}
                                className="mr-2 animate-spin"
                              />{" "}
                              Saving...
                            </>
                          ) : editingService ? (
                            "Update Service"
                          ) : (
                            <>
                              <Plus size={14} className="mr-2" /> Add Service
                            </>
                          )}
                        </Button>
                        {editingService && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelEditService}
                            data-ocid="admin.service.cancel_button"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </form>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">
                      Existing Services ({services.length})
                    </h3>
                    {services.length === 0 ? (
                      <div
                        data-ocid="admin.services.empty_state"
                        className="text-center py-8 text-muted-foreground text-sm"
                      >
                        No services yet. Add one above.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {services.map((service, idx) => (
                          <div
                            key={String(service.id)}
                            data-ocid={`admin.service.row.${idx + 1}`}
                            className="flex items-start gap-3 p-3 rounded-md border border-border bg-secondary hover:bg-accent/50 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">
                                {service.name}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                {service.description}
                              </p>
                              <p className="text-xs font-semibold text-foreground mt-1">
                                {service.price}
                              </p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => startEditService(service)}
                                data-ocid={`admin.service.edit_button.${idx + 1}`}
                              >
                                <Pencil size={12} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteService(service.id)}
                                data-ocid={`admin.service.delete_button.${idx + 1}`}
                                disabled={deleteService.isPending}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Collection Tab */}
                <TabsContent value="collection" className="p-6 space-y-6 mt-0">
                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-4">
                      {editingItem ? "Edit Customer" : "Add Customer"}
                    </h3>
                    <form
                      onSubmit={handleCollectionSubmit}
                      className="space-y-3"
                    >
                      <div>
                        <Label htmlFor="col-name">Customer Name *</Label>
                        <Input
                          id="col-name"
                          data-ocid="admin.collection.name.input"
                          value={collectionForm.name}
                          onChange={(e) =>
                            setCollectionForm((p) => ({
                              ...p,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Full name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="col-mobile">Mobile *</Label>
                        <Input
                          id="col-mobile"
                          data-ocid="admin.collection.mobile.input"
                          value={collectionForm.mobile}
                          onChange={(e) =>
                            setCollectionForm((p) => ({
                              ...p,
                              mobile: e.target.value,
                            }))
                          }
                          placeholder="Mobile number"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="col-day">Collection Day *</Label>
                        <Select
                          value={collectionForm.collectionDay}
                          onValueChange={(v) =>
                            setCollectionForm((p) => ({
                              ...p,
                              collectionDay: v,
                            }))
                          }
                        >
                          <SelectTrigger
                            id="col-day"
                            data-ocid="admin.collection.select"
                          >
                            <SelectValue placeholder="Select day" />
                          </SelectTrigger>
                          <SelectContent>
                            {DAYS_OF_WEEK.map((d) => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <Button
                          type="submit"
                          disabled={isItemSaving}
                          data-ocid="admin.collection.submit_button"
                          className="flex-1"
                        >
                          {isItemSaving ? (
                            <>
                              <Loader2
                                size={14}
                                className="mr-2 animate-spin"
                              />{" "}
                              Saving...
                            </>
                          ) : editingItem ? (
                            "Update Customer"
                          ) : (
                            <>
                              <Plus size={14} className="mr-2" /> Add Customer
                            </>
                          )}
                        </Button>
                        {editingItem && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelEditItem}
                            data-ocid="admin.collection.cancel_button"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </form>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">
                      Existing Customers ({collectionItems.length})
                    </h3>
                    {collectionItems.length === 0 ? (
                      <div
                        data-ocid="admin.collection.empty_state"
                        className="text-center py-8 text-muted-foreground text-sm"
                      >
                        No customers yet. Add one above.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {collectionItems.map((item, idx) => (
                          <div
                            key={String(item.id)}
                            data-ocid={`admin.collection.row.${idx + 1}`}
                            className="flex items-center gap-3 p-3 rounded-md border border-border bg-secondary hover:bg-accent/50 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {item.mobile} · {item.collectionDay}
                              </p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => startEditItem(item)}
                                data-ocid={`admin.collection.edit_button.${idx + 1}`}
                              >
                                <Pencil size={12} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteItem(item.id)}
                                data-ocid={`admin.collection.delete_button.${idx + 1}`}
                                disabled={deleteItem.isPending}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
