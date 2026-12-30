import api from "./api";

// Order details returned by the partner APIs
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

  // Customer-selected delivery GPS coordinates
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
  deliveryAccuracyMeters: number | null;

  orderedAt: string;
  updatedAt: string;

  items?: DeliveryOrderItem[];
}

// Individual products inside an order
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

// GPS coordinates captured by the delivery partner
export interface GpsLocationRequest {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

// Request sent when completing a delivery
export interface DeliveryCompletionRequest
  extends GpsLocationRequest {
  status: "DELIVERED";
}

// GPS information stored by the backend
export interface DeliveryLocation {
  orderId: number;
  partnerId: number;

  // Partner pickup GPS
  pickupLatitude: number;
  pickupLongitude: number;
  pickupAccuracyMeters: number;
  pickupRecordedAt: string;

  // Partner's actual delivery GPS
  deliveryLatitude: number | null;
  deliveryLongitude: number | null;
  deliveryAccuracyMeters: number | null;
  deliveryRecordedAt: string | null;

  // Haversine straight-line distance
  distanceKm: number | null;
}

// Response returned after partner actions
export interface DeliveryActionResponse {
  message: string;
  orderId?: number;
  status?: string;
  distanceKm?: number;
  distanceType?: string;
  earningRecorded?: boolean;
}

// Get active deliveries assigned to the logged-in partner
export const getMyDeliveries = async (): Promise<DeliveryOrder[]> => {
  const response = await api.get<DeliveryOrder[]>("/partner/orders");
  return response.data;
};

// Get completed delivery history
export const getDeliveryHistory = async (): Promise<DeliveryOrder[]> => {
  const response = await api.get<DeliveryOrder[]>(
    "/partner/delivery-history"
  );

  return response.data;
};

// Get complete details of one assigned delivery
export const getDeliveryDetails = async (
  orderId: number
): Promise<DeliveryOrder> => {
  const response = await api.get<DeliveryOrder>(
    `/partner/orders/${orderId}`
  );

  return response.data;
};

// Capture and save partner pickup GPS coordinates
export const capturePickupLocation = async (
  orderId: number,
  location: GpsLocationRequest
): Promise<DeliveryActionResponse> => {
  const response = await api.post<DeliveryActionResponse>(
    `/partner/orders/${orderId}/pickup-location`,
    location
  );

  return response.data;
};

// Capture partner's actual delivery GPS and complete the order
export const completeDelivery = async (
  orderId: number,
  location: GpsLocationRequest
): Promise<DeliveryActionResponse> => {
  const request: DeliveryCompletionRequest = {
    status: "DELIVERED",
    ...location,
  };

  const response = await api.patch<DeliveryActionResponse>(
    `/partner/orders/${orderId}/status`,
    request
  );

  return response.data;
};

// Retrieve saved pickup and actual delivery GPS information
export const getDeliveryLocation = async (
  orderId: number
): Promise<DeliveryLocation> => {
  const response = await api.get<DeliveryLocation>(
    `/partner/orders/${orderId}/location`
  );

  return response.data;
};