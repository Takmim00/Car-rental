"use client";

import axios from "axios";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Modal,
  SelectField,
  carolaToast,
  type TableColumn,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

function MyCarContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortValue, setSortValue] = useState("dateAdded-desc");
  const [deleteTarget, setDeleteTarget] = useState<Car | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCars = useCallback(async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const [sortBy, order] = sortValue.split("-");
      const params = new URLSearchParams({ email: user.email });
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);

      const { data } = await axios.get<Car[]>(
        `/api/myCars?${params.toString()}`,
        { withCredentials: true }
      );
      setCars(data);
    } catch (error) {
      console.error("Error fetching user cars:", error);
    } finally {
      setLoading(false);
    }
  }, [sortValue, user?.email]);

  useEffect(() => {
    void fetchCars();
  }, [fetchCars]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data } = await axios.delete<{ deletedCount: number }>(
        `/api/cars/${deleteTarget._id}`,
        { withCredentials: true }
      );
      if (data.deletedCount > 0) {
        setCars((prev) => prev.filter((c) => c._id !== deleteTarget._id));
        carolaToast.success("Vehicle removed from listing");
        setDeleteTarget(null);
      }
    } catch {
      carolaToast.error("Failed to delete vehicle.");
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<Car>[] = [
    {
      key: "model",
      header: "Vehicle",
      sortable: true,
      sortValue: (c) => c.carModel,
      render: (c) => (
        <div className="flex items-center gap-3">
          <img
            src={normalizeCarImage(c.images?.[0])}
            alt={c.carModel}
            className="h-12 w-20 shrink-0 border border-hairline object-cover"
          />
          <div>
            <div className="font-medium text-ink">{c.carModel}</div>
            <div className="font-mono text-[10px] text-muted">
              {c.location}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "rate",
      header: "Daily Rate",
      align: "right",
      sortable: true,
      sortValue: (c) => parsePrice(c.dailyRentalPrice),
      render: (c) => (
        <span className="font-mono font-medium tabular-nums text-ink">
          {formatCurrency(parsePrice(c.dailyRentalPrice))}/day
        </span>
      ),
    },
    {
      key: "availability",
      header: "Status",
      render: (c) => {
        const isAvailable =
          String(c.availability || "").toLowerCase() !== "unavailable";
        return (
          <Badge variant={isAvailable ? "available" : "unavailable"} dot>
            {isAvailable ? "Available" : "Unavailable"}
          </Badge>
        );
      },
    },
    {
      key: "dateAdded",
      header: "Added",
      render: (c) => (
        <span className="font-mono text-xs text-silver">
          {new Date(c.dateAdded).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Pencil className="h-3.5 w-3.5" />}
            onClick={() => router.push(`/updateCar/${c._id}`)}
          >
            Update
          </Button>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setDeleteTarget(c)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <section className="border border-hairline bg-surface p-5 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Fleet Console
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-display text-5xl text-ink">Manage Vehicles</h1>

          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Sort"
              value={sortValue}
              onChange={(e) => setSortValue(e.target.value)}
              options={[
                { label: "Newest First", value: "dateAdded-desc" },
                { label: "Oldest First", value: "dateAdded-asc" },
                { label: "Lowest Price", value: "dailyRentalPrice-asc" },
                { label: "Highest Price", value: "dailyRentalPrice-desc" },
              ]}
            />
            <Link
              href="/addCar"
              className="inline-flex h-11 items-center gap-2 bg-ember px-5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Vehicle</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-8">
        <DataTable
          caption="Listed Vehicles"
          columns={columns}
          data={cars}
          rowKey={(c) => c._id}
          loading={loading}
          emptyState={
            <EmptyState
              eyebrow="Empty Bay"
              title="No Vehicles Listed Yet"
              description="Add your first vehicle with photos, daily USD rate, and pickup hub."
              action={
                <Link
                  href="/addCar"
                  className="inline-flex bg-ember px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white"
                >
                  Add Your First Car →
                </Link>
              }
            />
          }
        />
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Vehicle"
        description={`Remove ${deleteTarget?.carModel || "this vehicle"} permanently?`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Delete Vehicle
            </Button>
          </>
        }
      >
        <p className="text-sm text-silver">
          This action cannot be undone and removes the vehicle from active fleet
          search.
        </p>
      </Modal>
    </div>
  );
}

export default function MyCarPage() {
  return (
    <PrivateRoute>
      <MyCarContent />
    </PrivateRoute>
  );
}
