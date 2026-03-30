import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Loader2, MoreVertical, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddCollectionItem,
  useDeleteCollectionItem,
  useGetCollectionItems,
  useUpdateCollectionItem,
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

interface CustomerItem {
  id: bigint;
  order: bigint;
  name: string;
  mobile: string;
  collectionDay: string;
  amount: string;
  imageUrl: string;
  description: string;
}

const SKELETON_ROWS = ["sk-1", "sk-2", "sk-3", "sk-4"];

interface FormData {
  name: string;
  mobile: string;
  collectionDay: string;
  amount: string;
}

const emptyForm: FormData = {
  name: "",
  mobile: "",
  collectionDay: "",
  amount: "",
};

type ModalMode = "add" | "edit" | "view" | null;

interface CollectionGridViewProps {
  onBack: () => void;
}

export default function CollectionGridView({
  onBack,
}: CollectionGridViewProps) {
  const { data: rawItems, isLoading } = useGetCollectionItems();
  const addItem = useAddCollectionItem();
  const updateItem = useUpdateCollectionItem();
  const deleteItem = useDeleteCollectionItem();

  const items = rawItems as unknown as CustomerItem[] | undefined;
  const allItems = items || [];

  const [filterDay, setFilterDay] = useState<string>("all");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedItem, setSelectedItem] = useState<CustomerItem | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<bigint | null>(null);

  const displayItems =
    filterDay === "all"
      ? allItems
      : allItems.filter((item) => item.collectionDay === filterDay);

  const openAdd = () => {
    setForm(emptyForm);
    setSelectedItem(null);
    setModalMode("add");
  };

  const openView = (item: CustomerItem) => {
    setSelectedItem(item);
    setModalMode("view");
  };

  const openEdit = (item: CustomerItem) => {
    setSelectedItem(item);
    setForm({
      name: item.name,
      mobile: item.mobile,
      collectionDay: item.collectionDay,
      amount: item.amount,
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedItem(null);
    setForm(emptyForm);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.mobile.trim() || !form.collectionDay.trim())
      return;
    try {
      await (addItem.mutateAsync as (item: any) => Promise<any>)({
        name: form.name,
        mobile: form.mobile,
        collectionDay: form.collectionDay,
        amount: form.amount,
        imageUrl: "",
        description: "",
      });
      toast.success("Customer added");
      closeModal();
    } catch {
      toast.error("Failed to add customer");
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    try {
      await (updateItem.mutateAsync as (item: any) => Promise<any>)({
        id: selectedItem.id,
        order: selectedItem.order,
        name: form.name,
        mobile: form.mobile,
        collectionDay: form.collectionDay,
        amount: form.amount,
        imageUrl: selectedItem.imageUrl,
        description: selectedItem.description,
      });
      toast.success("Customer updated");
      closeModal();
    } catch {
      toast.error("Failed to update customer");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteItem.mutateAsync(id);
      toast.success("Customer deleted");
      setDeleteConfirmId(null);
    } catch {
      toast.error("Failed to delete customer");
    }
  };

  const isSaving = addItem.isPending || updateItem.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen px-4 py-8 md:px-10 md:py-12"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header row */}
        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            onClick={onBack}
            data-ocid="collection_grid.back_button"
            className="flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <div className="h-6 w-px bg-border" />
          <h1
            className="text-2xl md:text-3xl font-bold text-primary flex-1"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Collections
          </h1>
          <Button
            onClick={openAdd}
            data-ocid="collection_grid.add_button"
            className="ml-auto"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>

        {/* Filter row */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
            Filter by Day:
          </span>
          <Select value={filterDay} onValueChange={setFilterDay}>
            <SelectTrigger
              className="w-44"
              data-ocid="collection_grid.filter_day"
            >
              <SelectValue placeholder="All Days" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Days</SelectItem>
              {DAYS_OF_WEEK.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {filterDay !== "all" && (
            <button
              type="button"
              onClick={() => setFilterDay("all")}
              className="text-xs text-muted-foreground underline hover:text-foreground transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60">
                <TableHead className="text-xs uppercase tracking-wider font-semibold">
                  Customer Name
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wider font-semibold">
                  Mobile
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wider font-semibold">
                  Collection Day
                </TableHead>
                <TableHead className="text-xs uppercase tracking-wider font-semibold">
                  Amount
                </TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? SKELETON_ROWS.map((k) => (
                    <TableRow key={k}>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-6" />
                      </TableCell>
                    </TableRow>
                  ))
                : displayItems.map((item, idx) => (
                    <TableRow
                      key={String(item.id)}
                      data-ocid={`collection_grid.item.${idx + 1}`}
                      className="hover:bg-muted/40 transition-colors"
                    >
                      <TableCell className="font-semibold text-foreground">
                        {item.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.mobile}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.collectionDay}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.amount}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-ocid={`collection_grid.dropdown_menu.${idx + 1}`}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => openEdit(item)}
                              data-ocid={`collection_grid.edit_button.${idx + 1}`}
                            >
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openView(item)}
                              data-ocid={`collection_grid.view.${idx + 1}`}
                            >
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleteConfirmId(item.id)}
                              data-ocid={`collection_grid.delete_button.${idx + 1}`}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>

          {!isLoading && displayItems.length === 0 && (
            <div
              data-ocid="collection_grid.empty_state"
              className="text-center py-16 text-muted-foreground"
            >
              {filterDay !== "all" ? (
                <p className="text-lg">No customers for {filterDay}.</p>
              ) : (
                <>
                  <p className="text-lg">No customers yet.</p>
                  <p className="text-sm mt-1">
                    Click "+ Add" to add a customer.
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-right">
          {!isLoading &&
            `${displayItems.length} record${displayItems.length !== 1 ? "s" : ""}${
              filterDay !== "all" ? ` for ${filterDay}` : ""
            }`}
        </p>
      </div>

      {/* Add Modal */}
      <Dialog
        open={modalMode === "add"}
        onOpenChange={(o) => !o && closeModal()}
      >
        <DialogContent data-ocid="collection_grid.modal">
          <DialogHeader>
            <DialogTitle>Add Customer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitAdd} className="space-y-4 py-2">
            <div>
              <Label htmlFor="add-name">Customer Name *</Label>
              <Input
                id="add-name"
                data-ocid="collection_grid.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Full name"
                required
              />
            </div>
            <div>
              <Label htmlFor="add-mobile">Mobile *</Label>
              <Input
                id="add-mobile"
                data-ocid="collection_grid.input"
                value={form.mobile}
                onChange={(e) =>
                  setForm((p) => ({ ...p, mobile: e.target.value }))
                }
                placeholder="Mobile number"
                required
              />
            </div>
            <div>
              <Label htmlFor="add-day">Collection Day *</Label>
              <Select
                value={form.collectionDay}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, collectionDay: v }))
                }
              >
                <SelectTrigger id="add-day" data-ocid="collection_grid.select">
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
            <div>
              <Label htmlFor="add-amount">Amount</Label>
              <Input
                id="add-amount"
                data-ocid="collection_grid.input"
                value={form.amount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, amount: e.target.value }))
                }
                placeholder="e.g. 500"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                data-ocid="collection_grid.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                data-ocid="collection_grid.submit_button"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Add Customer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={modalMode === "edit"}
        onOpenChange={(o) => !o && closeModal()}
      >
        <DialogContent data-ocid="collection_grid.modal">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4 py-2">
            <div>
              <Label htmlFor="edit-name">Customer Name *</Label>
              <Input
                id="edit-name"
                data-ocid="collection_grid.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-mobile">Mobile *</Label>
              <Input
                id="edit-mobile"
                data-ocid="collection_grid.input"
                value={form.mobile}
                onChange={(e) =>
                  setForm((p) => ({ ...p, mobile: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-day">Collection Day *</Label>
              <Select
                value={form.collectionDay}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, collectionDay: v }))
                }
              >
                <SelectTrigger id="edit-day" data-ocid="collection_grid.select">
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
            <div>
              <Label htmlFor="edit-amount">Amount</Label>
              <Input
                id="edit-amount"
                data-ocid="collection_grid.input"
                value={form.amount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, amount: e.target.value }))
                }
                placeholder="e.g. 500"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                data-ocid="collection_grid.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                data-ocid="collection_grid.submit_button"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Update Customer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog
        open={modalMode === "view"}
        onOpenChange={(o) => !o && closeModal()}
      >
        <DialogContent data-ocid="collection_grid.modal">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-2">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Customer Name
                </p>
                <p className="font-semibold">{selectedItem.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Mobile
                </p>
                <p className="font-semibold">{selectedItem.mobile}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Collection Day
                </p>
                <p className="font-semibold">{selectedItem.collectionDay}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                  Amount
                </p>
                <p className="font-semibold">{selectedItem.amount || "—"}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              onClick={closeModal}
              data-ocid="collection_grid.close_button"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(o) => !o && setDeleteConfirmId(null)}
      >
        <DialogContent data-ocid="collection_grid.dialog">
          <DialogHeader>
            <DialogTitle>Delete Customer</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Are you sure you want to delete this customer? This cannot be
            undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              data-ocid="collection_grid.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteConfirmId !== null && handleDelete(deleteConfirmId)
              }
              disabled={deleteItem.isPending}
              data-ocid="collection_grid.confirm_button"
            >
              {deleteItem.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
