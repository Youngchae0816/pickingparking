// src/types/navigation.ts
export type RootStackParamList = {
  // 검색→주차장 선택 후 넘어올 때 넘겨줄 값
  Reserve: {
    lotId: number;
    lotName: string;
    pricePer30?: number; // 없으면 금액 표시는 숨김
  };
  ReservationDone: {
    reservationId: number | string;
    lotName: string;
    startAt: string; // "YYYY-MM-DD HH:mm"
    endAt: string;
    plate: string;
    amount?: number;
  };
  MyReservations: undefined;
};
