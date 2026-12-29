

import { useSales } from "../hooks/useSales";
import SaleDetailModal from "./SaleDetailModal";

interface Props {
  sales: ReturnType<typeof useSales>;
}

export default function InvoiceSummaryModal({ sales }: Props) {
  return (
<SaleDetailModal
  invoice={sales.selectedInvoice}
  loading={sales.loadingInvoiceDetail}
  onClose={sales.closeInvoiceDetail}
  onCancel={sales.cancelSelectedInvoice}
/>
  );
}

