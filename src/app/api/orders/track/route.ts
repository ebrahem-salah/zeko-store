import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/dbConnect';
import Order from '@/models/Order';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawQuery = (searchParams.get('q') || '').trim();

    if (!rawQuery || rawQuery.length < 4) {
      return NextResponse.json(
        { success: false, message: 'يرجى إدخال رقم الأوردر أو رقم الهاتف بشكل صحيح.' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Clean up '#' if user pasted '#ORD-...'
    const cleaned = rawQuery.replace(/^#/, '').trim();
    const isPhoneSearch = /^[\d+\-\s]{8,15}$/.test(cleaned);

    let orders: any[] = [];

    if (isPhoneSearch) {
      const normalizedDigits = cleaned.replace(/\D/g, '');
      const last9 = normalizedDigits.slice(-9);
      orders = await Order.find({
        customerPhone: { $regex: last9, $options: 'i' },
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();
    } else {
      orders = await Order.find({
        orderNumber: { $regex: `^${cleaned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      })
        .limit(1)
        .lean();
    }

    if (!orders || orders.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'لم يتم العثور على طلبات مطابقة. تأكد من رقم الأوردر أو رقم الهاتف وحاول مرة أخرى.',
        },
        { status: 404 }
      );
    }

    // Return sanitized public-safe order details
    const safeOrders = orders.map((o) => ({
      orderNumber: o.orderNumber,
      customerFirstName: (o.customerName || '').split(' ')[0] || 'عميلنا العزيز',
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      items: (o.items || []).map((item: any) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image || '',
      })),
      subtotal: o.subtotal,
      discount: o.discount || 0,
      total: o.total,
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      orders: safeOrders,
    });
  } catch (error) {
    console.error('Track order error:', error);
    return NextResponse.json(
      { success: false, message: 'حدث خطأ أثناء البحث عن الطلب.' },
      { status: 500 }
    );
  }
}
