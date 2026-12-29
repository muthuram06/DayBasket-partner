import api from "./api";

export interface DeliveryOrder {
  orderId: number;
  orderNumber: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryAddress: string;
  orderedAt: string;
  updatedAt: string;
  items?: DeliveryOrderItem[];
}

export interface DeliveryOrderItem {
  itemId: number;
  productId: number;
  productName: string;
  productSku: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
}

export interface GpsLocationRequest {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

export interface DeliveryCompletionRequest extends GpsLocationRequest {
  status: "DELIVERED";
}

export interface DeliveryLocation {
  orderId: number;
  partnerId: number;
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAccuracyMeters: number;
  pickupRecordedAt: string;
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
  deliveryAccuracyMeters: number | null;
  deliveryRecordedAt: string | null;
  distanceKm: number | null;
}

export interface DeliveryActionResponse {
  message: string;
  orderId?: number;
  status?: string;
  distanceKm?: number;
  distanceType?: string;
  earningRecorded?: boolean;
}

export const getMyDeliveries = async (): Promise<DeliveryOrder[]> => {
  const response = await api.get("/partner/orders");
  return response.data;
};

export const getDeliveryHistory = async (): Promise<DeliveryOrder[]> => {
  const response = await api.get("/partner/delivery-history");
  return response.data;
};

export const getDeliveryDetails = async (
  orderId: number
): Promise<DeliveryOrder> => {
  const response = await api.get(`/partner/orders/${orderId}`);
  return response.data;
};

export const capturePickupLocation = async (
  orderId: number,
  location: GpsLocationRequest
): Promise<DeliveryActionResponse> => {
  const response = await api.post(
    `/partner/orders/${orderId}/pickup-location`,
    location
  );

  return response.data;
};

export const completeDelivery = async (
  orderId: number,
  location: GpsLocationRequest
): Promise<DeliveryActionResponse> => {
  const response = await api.patch(
    `/partner/orders/${orderId}/status`,
    {
      status: "DELIVERED",
      ...location,
    } satisfies DeliveryCompletionRequest
  );

  return response.data;
};

export const getDeliveryLocation = async (
  orderId: number
): Promise<DeliveryLocation> => {
  const response = await api.get(
    `/partner/orders/${orderId}/location`
  );

  return response.data;
};