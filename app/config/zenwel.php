<?php

// Katalog tabel staging Zenwel (lapisan 1). DIGENERATE dari header CSV ekspor Zenwel Biz; dipakai migrasi raw_* dan perintah impor.
// peran: mentah = sumber tabel bersih POS; validasi = hanya dipakai rekonsiliasi; arsip = disimpan saja, tidak masuk tabel bersih.
// header: nama kolom persis di CSV (dipakai mencocokkan file ke tabel); kolom: nama kolom TEXT di tabel (urutan sama dengan header).

return [
    'laporan' => [
        'raw_appointmentcancellation' => [
            'jenis' => 'appointmentcancellation', 'peran' => 'mentah', 'kunci' => 'Ref # + cabang',
            'header' => ['Ref #', 'Client', 'Service', 'Scheduled date', 'Cancelled date', 'Cancelled by', 'Reason', 'Price'],
            'kolom' => ['ref', 'client', 'service', 'scheduled_date', 'cancelled_date', 'cancelled_by', 'reason', 'price'],
        ],
        'raw_appointmentdetail' => [
            'jenis' => 'appointmentdetail', 'peran' => 'mentah', 'kunci' => 'ref + cabang',
            'header' => ['ref', 'client', 'staff', 'service', 'scheduled_date', 'start_time', 'end_time', 'price', 'invoice_number', 'status', 'invoice_date', 'last_payment_date', 'amount_sales', 'amount_payment', 'created'],
            'kolom' => ['ref', 'client', 'staff', 'service', 'scheduled_date', 'start_time', 'end_time', 'price', 'invoice_number', 'status', 'invoice_date', 'last_payment_date', 'amount_sales', 'amount_payment', 'created'],
        ],
        'raw_appointments_summary' => [
            'jenis' => 'appointments_summary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Staff name', 'Appointments', 'Total value'],
            'kolom' => ['staff_name', 'appointments', 'total_value'],
        ],
        'raw_cashmovementregister' => [
            'jenis' => 'cashmovementregister', 'peran' => 'arsip', 'kunci' => 'tidak diimpor ke tabel bersih',
            'header' => ['Opening', 'Closing', 'Staff', 'Expected', 'Counted', 'Differences'],
            'kolom' => ['opening', 'closing', 'staff', 'expected', 'counted', 'differences'],
        ],
        'raw_clientlist' => [
            'jenis' => 'clientlist', 'peran' => 'mentah', 'kunci' => 'Client ID (global lintas cabang)',
            'header' => ['Client ID', 'Name', 'Blocked', 'Block Reason', 'Appointments', 'No Shows', 'Total Sales', 'Outstanding', 'Gender', 'Mobile Number', 'Telephone', 'Email', 'Accepts Marketing', 'Address', 'Last Location', 'Date of Birth', 'Last Appointment', 'Note', 'Loyalty Point', 'Total Invoice', 'Last Bought Item', 'Last Checkout Date'],
            'kolom' => ['client_id', 'name', 'blocked', 'block_reason', 'appointments', 'no_shows', 'total_sales', 'outstanding', 'gender', 'mobile_number', 'telephone', 'email', 'accepts_marketing', 'address', 'last_location', 'date_of_birth', 'last_appointment', 'note', 'loyalty_point', 'total_invoice', 'last_bought_item', 'last_checkout_date'],
        ],
        'raw_clientretention' => [
            'jenis' => 'clientretention', 'peran' => 'mentah', 'kunci' => 'Mobile Number',
            'header' => ['Name', 'Mobile Number', 'Email', 'Last Appointment', 'Last Location', 'Days Absent', 'Staff', 'Last Visit Sales', 'Total Sales', 'Total Appointments'],
            'kolom' => ['name', 'mobile_number', 'email', 'last_appointment', 'last_location', 'days_absent', 'staff', 'last_visit_sales', 'total_sales', 'total_appointments'],
        ],
        'raw_discountsummary' => [
            'jenis' => 'discountsummary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Discount', 'Discounts Item', 'Items Value', 'Discount Amount', 'Discount Refunds', 'Discount Net'],
            'kolom' => ['discount', 'discounts_item', 'items_value', 'discount_amount', 'discount_refunds', 'discount_net'],
        ],
        'raw_financesummary' => [
            'jenis' => 'financesummary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => [],
            'kolom' => ['kolom_1', 'kolom_2', 'kolom_3', 'kolom_4', 'kolom_5'],
        ],
        'raw_itemsales' => [
            'jenis' => 'itemsales', 'peran' => 'validasi', 'kunci' => 'dipakai pembanding salesitembydate',
            'header' => ['No Receipt', 'Invoice No', 'Date', 'Sales by', 'Serve by', 'Source', 'Sales Type', 'Customer', 'Item', 'Location', 'Received by', 'Sales Status', 'Qty'],
            'kolom' => ['no_receipt', 'invoice_no', 'date', 'sales_by', 'serve_by', 'source', 'sales_type', 'customer', 'item', 'location', 'received_by', 'sales_status', 'qty'],
        ],
        'raw_outstandinginvoice' => [
            'jenis' => 'outstandinginvoice', 'peran' => 'mentah', 'kunci' => 'Invoice #',
            'header' => ['Invoice #', 'Location', 'Status', 'Invoice Date', 'Due Date', 'Overdue', 'Customer', 'Gross Total', 'Amount Due'],
            'kolom' => ['invoice', 'location', 'status', 'invoice_date', 'due_date', 'overdue', 'customer', 'gross_total', 'amount_due'],
        ],
        'raw_paymentlog' => [
            'jenis' => 'paymentlog', 'peran' => 'mentah', 'kunci' => 'Invoice No + Transaction + Payment Method + Amount + urutan baris',
            'header' => ['Invoice No.', 'Transaction', 'Amount', 'Change Amount', 'Markup Price', 'Net Amount', 'Sales Discount', 'Sales by voucher redemption', 'Tips', 'Received by staff', 'Payment Method', 'Reference Number', 'Pay Date', 'Invoice Date', 'Location', 'Customer'],
            'kolom' => ['invoice_no', 'transaction', 'amount', 'change_amount', 'markup_price', 'net_amount', 'sales_discount', 'sales_by_voucher_redemption', 'tips', 'received_by_staff', 'payment_method', 'reference_number', 'pay_date', 'invoice_date', 'location', 'customer'],
        ],
        'raw_paymentsummary' => [
            'jenis' => 'paymentsummary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Payment', 'Transactions', 'Gross Payments', 'Refunds', 'Sales by voucher redemption', 'Change Payments', 'Net Payments'],
            'kolom' => ['payment', 'transactions', 'gross_payments', 'refunds', 'sales_by_voucher_redemption', 'change_payments', 'net_payments'],
        ],
        'raw_pointredemable' => [
            'jenis' => 'pointredemable', 'peran' => 'mentah', 'kunci' => 'Date + Invoice No. + Customer + Status',
            'header' => ['Date', 'Invoice No.', 'Customer', 'Point Expiry', 'Status', 'Point'],
            'kolom' => ['date', 'invoice_no', 'customer', 'point_expiry', 'status', 'point'],
        ],
        'raw_pointredemption' => [
            'jenis' => 'pointredemption', 'peran' => 'mentah', 'kunci' => 'Invoice No. + redeemed time',
            'header' => ['Date', 'Invoice No.', 'Customer', 'redeemed time', 'redeemed point pts', 'redeemed amount'],
            'kolom' => ['date', 'invoice_no', 'customer', 'redeemed_time', 'redeemed_point_pts', 'redeemed_amount'],
        ],
        'raw_productconsumption' => [
            'jenis' => 'productconsumption', 'peran' => 'validasi', 'kunci' => '-',
            'header' => [],
            'kolom' => ['kolom_1', 'kolom_2', 'kolom_3', 'kolom_4', 'kolom_5', 'kolom_6'],
        ],
        'raw_productsalesperformance' => [
            'jenis' => 'productsalesperformance', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Product Name', 'Stock on Hand', 'Qty Sold', 'Cost of Goods Sold', 'Net Sales', 'Av. Net Price'],
            'kolom' => ['product_name', 'stock_on_hand', 'qty_sold', 'cost_of_goods_sold', 'net_sales', 'av_net_price'],
        ],
        'raw_reportpromovouchercodes' => [
            'jenis' => 'reportPromoVoucherCodes', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Name', 'Discount Value', 'Start Date', 'Expiry Date', 'Status', 'Total Voucher', 'Available', 'Redeemed'],
            'kolom' => ['name', 'discount_value', 'start_date', 'expiry_date', 'status', 'total_voucher', 'available', 'redeemed'],
        ],
        'raw_salesandcashinout' => [
            'jenis' => 'salesandcashinout', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['title', 'type_name', 'date', 'amount'],
            'kolom' => ['title', 'type_name', 'date', 'amount'],
        ],
        'raw_salesbychannel' => [
            'jenis' => 'salesbychannel', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbycustomer' => [
            'jenis' => 'salesbycustomer', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Name', 'Mobile Number', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['name', 'mobile_number', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbyday' => [
            'jenis' => 'salesbyday', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discount in Sales', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discount_in_sales', 'total_sales'],
        ],
        'raw_salesbyhour' => [
            'jenis' => 'salesbyhour', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbyitem' => [
            'jenis' => 'salesbyitem', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Discount in Sales', 'Sales by voucher redemption', 'Rounding Amount', 'Total Sales', 'Payment Ref'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'discount_in_sales', 'sales_by_voucher_redemption', 'rounding_amount', 'total_sales', 'payment_ref'],
        ],
        'raw_salesbylocation' => [
            'jenis' => 'salesbylocation', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbymonth' => [
            'jenis' => 'salesbymonth', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'total_sales'],
        ],
        'raw_salesbypackage' => [
            'jenis' => 'salesbypackage', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Discounts In Sales', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'discounts_in_sales', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'total_sales'],
        ],
        'raw_salesbyproduct' => [
            'jenis' => 'salesbyproduct', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Item Category', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['item', 'item_category', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbyproductvariant' => [
            'jenis' => 'salesbyproductvariant', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales', 'Total Cost price', 'Total Profit'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales', 'total_cost_price', 'total_profit'],
        ],
        'raw_salesbyquarter' => [
            'jenis' => 'salesbyquarter', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Quarter', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Total Sales'],
            'kolom' => ['quarter', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'total_sales'],
        ],
        'raw_salesbyservice' => [
            'jenis' => 'salesbyservice', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Item Variant', 'Item Group', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales', 'Total Cost price', 'Total Profit'],
            'kolom' => ['item', 'item_variant', 'item_group', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales', 'total_cost_price', 'total_profit'],
        ],
        'raw_salesbyservicevariant' => [
            'jenis' => 'salesbyservicevariant', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales', 'Total Cost price', 'Total Profit'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales', 'total_cost_price', 'total_profit'],
        ],
        'raw_salesbystaff' => [
            'jenis' => 'salesbystaff', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Staff', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['staff', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbystaffbreakdown' => [
            'jenis' => 'salesbystaffbreakdown', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Staff', 'Services', 'Services sold', 'Products', 'Products sold', 'Discount In Sales', 'Total Sales', 'Vouchers', 'Vouchers sold', 'Total', '% Total', 'Item sold', 'Avg. Item Price'],
            'kolom' => ['staff', 'services', 'services_sold', 'products', 'products_sold', 'discount_in_sales', 'total_sales', 'vouchers', 'vouchers_sold', 'total', 'total_2', 'item_sold', 'avg_item_price'],
        ],
        'raw_salesbytype' => [
            'jenis' => 'salesbytype', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Sales by voucher redemption', 'Discounts In Sales', 'Total Sales'],
            'kolom' => ['item', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'sales_by_voucher_redemption', 'discounts_in_sales', 'total_sales'],
        ],
        'raw_salesbyyear' => [
            'jenis' => 'salesbyyear', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Year', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Total Sales'],
            'kolom' => ['year', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'total_sales'],
        ],
        'raw_salesdetailsbyitem' => [
            'jenis' => 'salesdetailsbyitem', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Item', 'Item Variant/Class Session', 'staff_name', 'Items Sold', 'Gross Sales', 'Discounts', 'Refunds', 'Net Sales', 'Tax', 'Discount in Sales', 'Sales by voucher redemption', 'Rounding Amount', 'Total Sales'],
            'kolom' => ['item', 'item_variant_class_session', 'staff_name', 'items_sold', 'gross_sales', 'discounts', 'refunds', 'net_sales', 'tax', 'discount_in_sales', 'sales_by_voucher_redemption', 'rounding_amount', 'total_sales'],
        ],
        'raw_salesitembydate' => [
            'jenis' => 'salesitembydate', 'peran' => 'mentah', 'kunci' => 'Receipt No + Item + urutan baris',
            'header' => ['Receipt No', 'Invoice No', 'Date', 'Time', 'Location Resource', 'Sales by', 'Received by', 'Serve by', 'Location', 'Source', 'Sales Type', 'Appointment Date', 'Sales Status', 'Item', 'Invoice Notes', 'Customer ID', 'Customer', 'Customer Mobile', 'Customer notes', 'Qty', 'Gross Sales', 'Discount Name', 'Discount', 'Sales Discount Name', 'Sales Discount', 'Tax', 'Voucher Code', 'Sales by voucher redemption', 'Total Sales', 'Payment Method', 'Payment Ref No', 'Ref No', 'Referral Code'],
            'kolom' => ['receipt_no', 'invoice_no', 'date', 'time', 'location_resource', 'sales_by', 'received_by', 'serve_by', 'location', 'source', 'sales_type', 'appointment_date', 'sales_status', 'item', 'invoice_notes', 'customer_id', 'customer', 'customer_mobile', 'customer_notes', 'qty', 'gross_sales', 'discount_name', 'discount', 'sales_discount_name', 'sales_discount', 'tax', 'voucher_code', 'sales_by_voucher_redemption', 'total_sales', 'payment_method', 'payment_ref_no', 'ref_no', 'referral_code'],
        ],
        'raw_saleslog' => [
            'jenis' => 'saleslog', 'peran' => 'validasi', 'kunci' => 'tanpa nomor faktur',
            'header' => ['Invoice Date', 'Staff', 'Type', 'Item', 'Qty', 'Gross Sales', 'Discounts', 'Discounts In Sales', 'Refunds', 'Net Sales', 'Tax', 'Voucher Code', 'Sales by voucher redemption', 'Total Sales'],
            'kolom' => ['invoice_date', 'staff', 'type', 'item', 'qty', 'gross_sales', 'discounts', 'discounts_in_sales', 'refunds', 'net_sales', 'tax', 'voucher_code', 'sales_by_voucher_redemption', 'total_sales'],
        ],
        'raw_salesprofitloss' => [
            'jenis' => 'salesprofitloss', 'peran' => 'validasi', 'kunci' => '-',
            'header' => [],
            'kolom' => ['kolom_1', 'kolom_2', 'kolom_3'],
        ],
        'raw_salesrefund' => [
            'jenis' => 'salesrefund', 'peran' => 'mentah', 'kunci' => 'invoice_number',
            'header' => ['invoice_number', 'invoice_date', 'source_by_name', 'location_name', 'customer_name', 'modified_time', 'modified_by_name', 'notes', 'amount', 'total_cost_price'],
            'kolom' => ['invoice_number', 'invoice_date', 'source_by_name', 'location_name', 'customer_name', 'modified_time', 'modified_by_name', 'notes', 'amount', 'total_cost_price'],
        ],
        'raw_salesvoided' => [
            'jenis' => 'salesvoided', 'peran' => 'mentah', 'kunci' => 'invoice_number',
            'header' => ['invoice_number', 'invoice_date', 'source_by_name', 'location_name', 'customer_name', 'modified_time', 'modified_by_name', 'notes', 'amount', 'total_cost_price'],
            'kolom' => ['invoice_number', 'invoice_date', 'source_by_name', 'location_name', 'customer_name', 'modified_time', 'modified_by_name', 'notes', 'amount', 'total_cost_price'],
        ],
        'raw_staff_attendance' => [
            'jenis' => 'staff attendance', 'peran' => 'arsip', 'kunci' => 'tidak diimpor ke tabel bersih',
            'header' => ['Date', 'Staff', 'Shift', 'Clock in', 'Clcok out', 'Duration', 'Early Min', 'Late Min', 'Overtime Min', 'Location'],
            'kolom' => ['date', 'staff', 'shift', 'clock_in', 'clcok_out', 'duration', 'early_min', 'late_min', 'overtime_min', 'location'],
        ],
        'raw_staffcommissidetailed' => [
            'jenis' => 'staffcommissidetailed', 'peran' => 'mentah', 'kunci' => 'Invoice.No + Item + Staff Member + urutan baris',
            'header' => ['Item type', 'Invoice Date', 'Invoice.No', 'Customer', 'Staff Member', 'Item', 'Variant name', 'Qty', 'Sale Value', 'Commission  Rate', 'Commission Amount'],
            'kolom' => ['item_type', 'invoice_date', 'invoice_no', 'customer', 'staff_member', 'item', 'variant_name', 'qty', 'sale_value', 'commission_rate', 'commission_amount'],
        ],
        'raw_staffcommissidetailed_ringkas' => [
            'jenis' => 'staffcommissidetailed', 'peran' => 'validasi', 'kunci' => 'Invoice.No + Item + Staff Member + urutan baris',
            'header' => ['Item type', 'Item', 'Variant name', 'Qty', 'Sale Value', 'Commission  Rate', 'Commission Amount'],
            'kolom' => ['item_type', 'item', 'variant_name', 'qty', 'sale_value', 'commission_rate', 'commission_amount'],
        ],
        'raw_staffcommissionsummary' => [
            'jenis' => 'staffcommissionsummary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Staff Member', 'Service Sales Total', 'Service Commission', 'Class Commission', 'Class Sales Total', 'Class Plan Commission', 'Class Plan Sales Total', 'Product Sales Total', 'Product Commission', 'Voucher Sales Total', 'Voucher Commission', 'Commission Total'],
            'kolom' => ['staff_member', 'service_sales_total', 'service_commission', 'class_commission', 'class_sales_total', 'class_plan_commission', 'class_plan_sales_total', 'product_sales_total', 'product_commission', 'voucher_sales_total', 'voucher_commission', 'commission_total'],
        ],
        'raw_staffworkinghours' => [
            'jenis' => 'staffWorkingHours', 'peran' => 'arsip', 'kunci' => 'tidak diimpor ke tabel bersih',
            'header' => ['Name', 'Location', 'Date', 'Start', 'End', 'Duration In Seconds'],
            'kolom' => ['name', 'location', 'date', 'start', 'end', 'duration_in_seconds'],
        ],
        'raw_stockmovementlog' => [
            'jenis' => 'stockmovementlog', 'peran' => 'arsip', 'kunci' => 'tidak diimpor ke tabel bersih (stok sudah dimigrasi 30 Nov)',
            'header' => ['Time & Date', 'Product', 'SKU', 'Barcode', 'Brand', 'Category', 'Supplier', 'Location', 'Staff', 'Sender Location', 'Received Location', 'Received by staff', 'Action', 'Adjustment', 'Cost Price', 'Adjustment Cost', 'On Hand', 'On Hand Cost'],
            'kolom' => ['time_date', 'product', 'sku', 'barcode', 'brand', 'category', 'supplier', 'location', 'staff', 'sender_location', 'received_location', 'received_by_staff', 'action', 'adjustment', 'cost_price', 'adjustment_cost', 'on_hand', 'on_hand_cost'],
        ],
        'raw_stockmovementsummary' => [
            'jenis' => 'stockmovementsummary', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Product', 'SKU', 'Barcode', 'Brand', 'Category', 'Supplier', 'Start Stock', 'Received', 'Sold', 'Refund', 'Void', 'Deducted', 'End Stock', 'End Value'],
            'kolom' => ['product', 'sku', 'barcode', 'brand', 'category', 'supplier', 'start_stock', 'received', 'sold', 'refund', 'void', 'deducted', 'end_stock', 'end_value'],
        ],
        'raw_stockonhand' => [
            'jenis' => 'stockonhand', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Product', 'Location', 'Barcode', 'SKU', 'Supplier', 'Brand', 'Category', 'Stock on Hand', 'Total Cost', 'Average Cost', 'Total Retail Value', 'Retail Price', 'Reorder Point', 'Reorder Amount'],
            'kolom' => ['product', 'location', 'barcode', 'sku', 'supplier', 'brand', 'category', 'stock_on_hand', 'total_cost', 'average_cost', 'total_retail_value', 'retail_price', 'reorder_point', 'reorder_amount'],
        ],
        'raw_tipscollected' => [
            'jenis' => 'tipscollected', 'peran' => 'mentah', 'kunci' => 'Invoice No + Staff Name',
            'header' => ['Date', 'Invoice No', 'Location', 'Staff Name', 'Amount'],
            'kolom' => ['date', 'invoice_no', 'location', 'staff_name', 'amount'],
        ],
        'raw_tipstaff' => [
            'jenis' => 'tipstaff', 'peran' => 'validasi', 'kunci' => '-',
            'header' => ['Staff', 'Collected Tips', 'Refunded Tips', 'Total Tips', 'Average Tips'],
            'kolom' => ['staff', 'collected_tips', 'refunded_tips', 'total_tips', 'average_tips'],
        ],
        'raw_voucheroutstandingbalance' => [
            'jenis' => 'voucheroutstandingbalance', 'peran' => 'mentah', 'kunci' => 'Code',
            'header' => ['Date', 'Invoice No.', 'Customer', 'Location', 'Type', 'Code', 'Display Name', 'Expiry', 'Status', 'Total', 'Redemeed', 'Remaining'],
            'kolom' => ['date', 'invoice_no', 'customer', 'location', 'type', 'code', 'display_name', 'expiry', 'status', 'total', 'redemeed', 'remaining'],
        ],
        'raw_voucherredemption' => [
            'jenis' => 'voucherredemption', 'peran' => 'mentah', 'kunci' => 'Code + redeemtion time',
            'header' => ['Date', 'Invoice No.', 'Customer', 'Location', 'Type', 'Code', 'Display Name', 'Expiry', 'redeemtion time', 'Status', 'Total', 'Redemeed', 'Remaining'],
            'kolom' => ['date', 'invoice_no', 'customer', 'location', 'type', 'code', 'display_name', 'expiry', 'redeemtion_time', 'status', 'total', 'redemeed', 'remaining'],
        ],
        'raw_vouchersales' => [
            'jenis' => 'vouchersales', 'peran' => 'mentah', 'kunci' => 'Code',
            'header' => ['Date', 'Invoice No.', 'Customer', 'Location', 'Type', 'Code', 'Display Name', 'Expiry', 'Status', 'Total Sales', 'Total', 'Redemeed', 'Remaining'],
            'kolom' => ['date', 'invoice_no', 'customer', 'location', 'type', 'code', 'display_name', 'expiry', 'status', 'total_sales', 'total', 'redemeed', 'remaining'],
        ],
    ],
];
