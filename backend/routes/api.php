<?php

use App\Http\Controllers\Api\Admin\AuditLogController;
use App\Http\Controllers\Api\Admin\ConfigurationController;
use App\Http\Controllers\Api\Admin\ReportController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\UserLockController;
use App\Http\Controllers\Api\Admin\UserSessionController;
use App\Http\Controllers\Api\Auth\CustomerAuthController;
use App\Http\Controllers\Api\Auth\PasswordRecoveryController;
use App\Http\Controllers\Api\Auth\SessionController;
use App\Http\Controllers\Api\Auth\StaffAuthController;
use App\Http\Controllers\Api\Auth\TwoFactorController;
use App\Http\Controllers\Api\Cash\CashShiftController;
use App\Http\Controllers\Api\Chat\ConversationController;
use App\Http\Controllers\Api\Inventory\MovementController;
use App\Http\Controllers\Api\Inventory\ProductController;
use App\Http\Controllers\Api\Invoicing\InvoiceController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Portal\PortalAiController;
use App\Http\Controllers\Api\Portal\PortalChatController;
use App\Http\Controllers\Api\Portal\PortalInvoiceController;
use App\Http\Controllers\Api\Portal\PortalOrderController;
use App\Http\Controllers\Api\Portal\PortalQuoteController;
use App\Http\Controllers\Api\Portal\PortalWarrantyController;
use App\Http\Controllers\Api\Pos\SaleController;
use App\Http\Controllers\Api\Pos\SaleReturnController;
use App\Http\Controllers\Api\Purchasing\PurchasingController;
use App\Http\Controllers\Api\Workshop\AiAssistantController;
use App\Http\Controllers\Api\Workshop\AssignmentController;
use App\Http\Controllers\Api\Workshop\CustomerController;
use App\Http\Controllers\Api\Workshop\OrderFileController;
use App\Http\Controllers\Api\Workshop\PartRequestController;
use App\Http\Controllers\Api\Workshop\QuoteController;
use App\Http\Controllers\Api\Workshop\ServiceOrderController;
use App\Http\Controllers\Api\Workshop\StorageController;
use App\Http\Controllers\Api\Workshop\WarrantyController;
use App\Http\Controllers\Api\Workshop\WorkbenchController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Publicas
    Route::middleware('throttle:login')->group(function () {
        Route::post('auth/login', [StaffAuthController::class, 'login']);
        Route::post('auth/2fa/verify', [TwoFactorController::class, 'verify'])->name('auth.2fa.verify');
        Route::post('auth/2fa/resend', [TwoFactorController::class, 'resend'])->name('auth.2fa.resend');
        Route::post('portal/login', [CustomerAuthController::class, 'login']);

        // Recuperar Contraseña: pregunta de seguridad → contraseña temporal por correo
        foreach (['auth' => 'staff', 'portal' => 'customer'] as $prefix => $actor) {
            Route::post("{$prefix}/password/forgot", [PasswordRecoveryController::class, 'forgot'])
                ->defaults('actor', $actor)->name("{$prefix}.password.forgot");
            Route::post("{$prefix}/password/answer", [PasswordRecoveryController::class, 'answer'])
                ->defaults('actor', $actor)->name("{$prefix}.password.answer");
        }
    });

    Route::get('security-questions', [PasswordRecoveryController::class, 'questions']);

    // Foto de una orden: enlace firmado y con vencimiento (la etiqueta <img> no manda el token)
    Route::get('order-photos/{photo}/content', [OrderFileController::class, 'content'])
        ->whereNumber('photo')->middleware('signed')->name('order-photos.content');

    // Personal
    Route::middleware(['auth:sanctum', 'actor:staff'])->group(function () {
        Route::get('auth/me', [StaffAuthController::class, 'me']);
        Route::post('auth/logout', [StaffAuthController::class, 'logout']);
        Route::put('auth/password', [StaffAuthController::class, 'changePassword']);
        // Desbloquear la pantalla tras 30 min sin uso: confirma la contraseña sin abrir otra sesión
        Route::post('auth/confirm-password', [StaffAuthController::class, 'confirmPassword'])->middleware('throttle:5,1');
        Route::put('auth/security-question', [PasswordRecoveryController::class, 'setQuestion']);

        // Multisesión: sesiones activas
        Route::get('auth/sessions', [SessionController::class, 'index']);
        Route::delete('auth/sessions', [SessionController::class, 'destroyOthers']);
        Route::delete('auth/sessions/{session}', [SessionController::class, 'destroy'])->whereNumber('session');

        Route::middleware('password.changed')->group(function () {
            Route::middleware('permission:users.manage')->group(function () {
                Route::get('users/{user}/sessions', [UserSessionController::class, 'index']);
                Route::delete('users/{user}/sessions', [UserSessionController::class, 'destroyAll']);
                Route::delete('users/{user}/sessions/{session}', [UserSessionController::class, 'destroy'])->whereNumber('session');
                Route::post('users/{user}/unlock', [UserLockController::class, 'unlock']);

                // AD7 Usuarios y permisos (RF-01, RF-14)
                Route::get('roles', [UserController::class, 'roles']);
                Route::put('roles/{role}', [UserController::class, 'updateRole'])->whereNumber('role');
                Route::get('users', [UserController::class, 'index']);
                Route::post('users', [UserController::class, 'store']);
                Route::get('users/{user}', [UserController::class, 'show'])->whereNumber('user');
                Route::put('users/{user}', [UserController::class, 'update'])->whereNumber('user');
                Route::post('users/{user}/activate', [UserController::class, 'activate'])->whereNumber('user');
                Route::post('users/{user}/deactivate', [UserController::class, 'deactivate'])->whereNumber('user');
                Route::post('users/{user}/temporary-password', [UserController::class, 'temporaryPassword'])->whereNumber('user');
            });

            // recepcion
            Route::get('order-statuses', [ServiceOrderController::class, 'statuses']);

            Route::middleware('permission:orders.receive,orders.deliver,orders.assign,orders.quote')->group(function () {
                Route::get('service-orders', [ServiceOrderController::class, 'index']);
                Route::get('service-orders/{folio}', [ServiceOrderController::class, 'show']);
            });
            Route::post('service-orders', [ServiceOrderController::class, 'store'])->middleware('permission:orders.receive');

            // ── Taller: asignación (J1, J2, J7 · RF-04) ──
            Route::middleware('permission:orders.assign')->group(function () {
                Route::get('workshop/board', [AssignmentController::class, 'board']);
                Route::get('technicians', [AssignmentController::class, 'technicians']);
                Route::post('service-orders/{folio}/assign', [AssignmentController::class, 'assign']);
                Route::post('service-orders/{folio}/priority', [AssignmentController::class, 'priority']);
            });
            Route::post('service-orders/{folio}/notes', [AssignmentController::class, 'note'])->middleware('permission:orders.assign,orders.repair');

            // ── Fotos de la orden: recepción (caja) y evidencias (técnico, jefe) ──
            Route::middleware('permission:orders.receive,orders.assign,orders.quote,orders.repair')->group(function () {
                Route::post('service-orders/{folio}/photos', [OrderFileController::class, 'store']);
                Route::delete('order-photos/{photo}', [OrderFileController::class, 'destroy'])->whereNumber('photo');
            });

            // ── Taller: banco de trabajo del técnico (T2, T3 · RF-05) ──
            Route::middleware('permission:orders.repair')->prefix('my/orders')->group(function () {
                Route::get('/', [WorkbenchController::class, 'index']);
                Route::get('{folio}', [WorkbenchController::class, 'show']);
                Route::post('{folio}/start', [WorkbenchController::class, 'start']);
                Route::post('{folio}/pause', [WorkbenchController::class, 'pause']);
                Route::post('{folio}/resume', [WorkbenchController::class, 'resume']);
                Route::post('{folio}/diagnosis', [WorkbenchController::class, 'diagnosis']);
                Route::post('{folio}/finish', [WorkbenchController::class, 'finish']);
                Route::post('{folio}/additional-damage', [WorkbenchController::class, 'additionalDamage']);
                Route::post('{folio}/return-to-counter', [WorkbenchController::class, 'returnToCounter']);
                // Diagnóstico asistido por IA: solo sugiere, el técnico confirma con /diagnosis
                Route::post('{folio}/ai-diagnosis', [AiAssistantController::class, 'diagnosis'])->middleware('throttle:ai');
            });
            Route::get('labor-levels', [WorkbenchController::class, 'laborLevels'])->middleware('permission:orders.repair,orders.quote');
            Route::get('ai/status', [AiAssistantController::class, 'status'])->middleware('permission:orders.repair,orders.quote');

            // ── Taller: garantías (C4 mostrador, J4 jefe, T4 técnico · RF-11) ──
            Route::middleware('permission:warranties.rule,orders.receive,orders.deliver')->group(function () {
                Route::get('warranties', [WarrantyController::class, 'index']);
                Route::get('warranties/{folio}', [WarrantyController::class, 'show']);
            });
            Route::middleware('permission:orders.receive')->group(function () {
                // C4: respuesta del cliente al presupuesto dada en mostrador o por teléfono (RF-07)
                Route::post('service-orders/{folio}/quote-response', [QuoteController::class, 'counterResponse']);
                Route::post('service-orders/{folio}/warranties', [WarrantyController::class, 'storeAtCounter']);
                Route::post('warranties/{folio}/receive', [WarrantyController::class, 'receive']);
            });
            Route::middleware('permission:warranties.rule')->group(function () {
                Route::post('warranties/{folio}/assign', [WarrantyController::class, 'assign']);
                Route::post('warranties/{folio}/rule', [WarrantyController::class, 'rule']);
            });
            Route::post('warranties/{folio}/deliver', [WarrantyController::class, 'deliver'])->middleware('permission:orders.deliver');
            Route::middleware('permission:orders.repair')->group(function () {
                Route::get('my/warranties', [WarrantyController::class, 'mine']);
                Route::post('my/warranties/{folio}/review', [WarrantyController::class, 'review']);
                Route::post('my/warranties/{folio}/finish', [WarrantyController::class, 'finish']);
            });

            // ── Chat con clientes (J11 · RF-12) ──
            Route::middleware('permission:chat.reply')->group(function () {
                Route::get('conversations', [ConversationController::class, 'index']);
                Route::get('conversations/{conversation}/messages', [ConversationController::class, 'messages'])->whereNumber('conversation');
                Route::post('conversations/{conversation}/messages', [ConversationController::class, 'reply'])->whereNumber('conversation');
                Route::post('conversations/{conversation}/photos', [ConversationController::class, 'photo'])->whereNumber('conversation');
                Route::post('conversations/{conversation}/close', [ConversationController::class, 'close'])->whereNumber('conversation');
                Route::get('quick-replies', [ConversationController::class, 'quickReplies']);
                Route::put('chat/availability', [ConversationController::class, 'availability']);
            });

            // ── Taller: refacciones (T5 técnico, J5 jefe · RF-05) ──
            Route::middleware('permission:parts.request')->group(function () {
                Route::post('my/orders/{folio}/part-requests', [PartRequestController::class, 'store']);
                Route::get('my/part-requests', [PartRequestController::class, 'mine']);
                Route::post('my/part-requests/{folio}/cancel', [PartRequestController::class, 'cancel']);
                Route::get('my/order-parts', [PartRequestController::class, 'myParts']);
                Route::post('my/order-parts/{orderPart}/return', [PartRequestController::class, 'returnPart'])->whereNumber('orderPart');
            });
            Route::middleware('permission:parts.handle')->group(function () {
                Route::get('part-requests', [PartRequestController::class, 'index']);
                Route::post('part-requests/{folio}/deliver', [PartRequestController::class, 'deliver']);
                Route::post('part-requests/{folio}/reject', [PartRequestController::class, 'reject']);
                Route::get('part-returns', [PartRequestController::class, 'returns']);
                Route::post('part-returns/{partReturn}/receive', [PartRequestController::class, 'receive'])->whereNumber('partReturn');
            });

            // ── Taller: cotización del jefe y liberación de equipos (J3, J8 · RF-10, RF-17) ──
            Route::middleware('permission:orders.quote')->group(function () {
                Route::get('quotes/to-quote', [QuoteController::class, 'toQuote']);
                Route::get('quotes/{folio}', [QuoteController::class, 'show']);
                Route::post('quotes/{folio}/send', [QuoteController::class, 'send']);
                // Borrador de cotización por IA: devuelve las líneas para /send, no guarda nada
                Route::post('quotes/{folio}/ai-draft', [AiAssistantController::class, 'quoteDraft'])->middleware('throttle:ai');
                Route::post('quotes/{folio}/return', [QuoteController::class, 'returnToTechnician']);
                Route::post('service-orders/{folio}/release', [QuoteController::class, 'release']);
                Route::post('service-orders/{folio}/confirm-no-repair', [QuoteController::class, 'confirmNoRepair']);
                Route::post('service-orders/{folio}/return-to-technician', [QuoteController::class, 'returnOrder']);
            });

            // ── Inventario (C7, J6, AD4 · RF-02) ──
            Route::middleware('permission:inventory.view')->group(function () {
                Route::get('categories', [ProductController::class, 'categories']);
                Route::get('products', [ProductController::class, 'index']);
                Route::get('products/{product}', [ProductController::class, 'show'])->whereNumber('product');
                Route::get('inventory/movements', [MovementController::class, 'index']);
            });
            Route::post('products', [ProductController::class, 'store'])->middleware('permission:catalog.prices,inventory.stock_in');
            // Datos del producto: caja y jefe; costo y precio solo con catalog.prices (lo revisa el controlador)
            Route::put('products/{product}', [ProductController::class, 'update'])->whereNumber('product')->middleware('permission:catalog.prices,inventory.stock_in');
            Route::post('inventory/stock-in', [MovementController::class, 'stockIn'])->middleware('permission:inventory.stock_in');
            Route::post('inventory/adjustments', [MovementController::class, 'adjust'])->middleware('permission:inventory.adjust');

            // ── Caja: turnos y cortes (C1, C10, AD3 · RF-13) ──
            Route::middleware('permission:cash.shift,cash.review_closing')->group(function () {
                Route::get('cash-registers', [CashShiftController::class, 'registers']);
                Route::get('cash-shifts', [CashShiftController::class, 'index']);
                Route::get('cash-shifts/{shift}', [CashShiftController::class, 'show'])->whereNumber('shift');
                Route::post('cash-shifts/{shift}/close', [CashShiftController::class, 'close'])->whereNumber('shift');
            });
            Route::middleware('permission:cash.shift')->group(function () {
                Route::get('cash-shifts/current', [CashShiftController::class, 'current']);
                Route::post('cash-shifts', [CashShiftController::class, 'open']);
            });
            Route::post('cash-shifts/{shift}/movements', [CashShiftController::class, 'movement'])->whereNumber('shift')->middleware('permission:cash.withdrawal');
            Route::post('cash-shifts/{shift}/review', [CashShiftController::class, 'review'])->whereNumber('shift')->middleware('permission:cash.review_closing');

            // ── Punto de venta y entrega de equipos (C2, C3, C6 · RF-08, RF-14) ──
            Route::middleware('permission:pos.sell')->group(function () {
                Route::post('sales', [SaleController::class, 'store']);
                Route::get('sales', [SaleController::class, 'index']);
                Route::get('sales/{folio}', [SaleController::class, 'show']);
                Route::get('credit-notes', [SaleReturnController::class, 'creditNotes']);
            });
            // C3 · cancelar y devolver (RF-03)
            Route::post('sales/{folio}/cancel', [SaleReturnController::class, 'cancel'])->middleware('permission:pos.cancel_sale');
            Route::post('sales/{folio}/returns', [SaleReturnController::class, 'store'])->middleware('permission:pos.refund');

            // ── Configuración del negocio y del taller (AD9, J9) ──
            Route::get('settings', [ConfigurationController::class, 'show']);
            Route::middleware('permission:settings.edit,orders.quote')->group(function () {
                Route::put('settings', [ConfigurationController::class, 'update']);
                Route::put('labor-levels', [ConfigurationController::class, 'laborLevels']);
            });
            Route::middleware('permission:settings.edit')->group(function () {
                Route::post('cash-registers', [ConfigurationController::class, 'storeCashRegister']);
                Route::put('cash-registers/{cashRegister}', [ConfigurationController::class, 'cashRegister'])->whereNumber('cashRegister');
                Route::put('message-templates/{code}', [ConfigurationController::class, 'messageTemplate']);
            });
            Route::put('quick-replies', [ConfigurationController::class, 'quickReplies'])->middleware('permission:settings.edit,chat.reply');

            // ── Bitácora del personal (AD8) ──
            Route::get('audit-logs', [AuditLogController::class, 'index'])->middleware('permission:audit.view');

            // ── Reportes (C9, AD1, AD2 · vistas v_daily_revenue y v_technician_performance) ──
            Route::middleware('permission:reports.view')->group(function () {
                Route::get('reports/daily-revenue', [ReportController::class, 'dailyRevenue']);
                Route::get('reports/technicians', [ReportController::class, 'technicians']);
                Route::get('reports/ratings', [ReportController::class, 'ratings']);
            });

            // ── Notificaciones internas (campanita) ──
            Route::get('notifications', [NotificationController::class, 'index']);
            Route::post('notifications/read-all', [NotificationController::class, 'readAll']);
            Route::post('notifications/{id}/read', [NotificationController::class, 'read']);

            Route::middleware('permission:customers.manage,orders.receive')->group(function () {
                Route::get('customers', [CustomerController::class, 'index']);
                Route::get('customers/{customer}', [CustomerController::class, 'show'])->whereNumber('customer');
            });
            Route::middleware('permission:customers.manage')->group(function () {
                Route::post('customers', [CustomerController::class, 'store']);
                Route::put('customers/{customer}', [CustomerController::class, 'update'])->whereNumber('customer');
                Route::post('customers/{customer}/temporary-password', [CustomerController::class, 'temporaryPassword'])->whereNumber('customer');
            });

            // Facturación simulada (RF-16): C3 en mostrador, AD6 administración
            Route::middleware('permission:invoicing.issue')->group(function () {
                Route::get('invoices', [InvoiceController::class, 'index']);
                Route::get('invoices/catalogs', [InvoiceController::class, 'catalogs']);
                Route::get('invoices/{invoice}', [InvoiceController::class, 'show'])->whereNumber('invoice');
                Route::get('invoices/{invoice}/xml', [InvoiceController::class, 'xml'])->whereNumber('invoice');
                Route::post('invoices', [InvoiceController::class, 'store']);
            });
            Route::middleware('permission:invoicing.cancel')->group(function () {
                Route::post('invoices/global', [InvoiceController::class, 'storeGlobal']);
                Route::post('invoices/{invoice}/cancel', [InvoiceController::class, 'cancel'])->whereNumber('invoice');
                Route::post('invoices/{invoice}/replace', [InvoiceController::class, 'replace'])->whereNumber('invoice');
            });
            Route::middleware('permission:customers.manage,invoicing.issue')->group(function () {
                Route::get('customers/{customer}/tax-profiles', [InvoiceController::class, 'profiles'])->whereNumber('customer');
                Route::post('customers/{customer}/tax-profiles', [InvoiceController::class, 'storeProfile'])->whereNumber('customer');
            });

            // Resguardo y abandono de equipos (RF-09, J9)
            Route::middleware('permission:orders.storage')->group(function () {
                Route::get('storage', [StorageController::class, 'index']);
                Route::post('storage/process', [StorageController::class, 'process']);
                Route::post('service-orders/{folio}/send-to-storage', [StorageController::class, 'sendToStorage']);
                Route::post('service-orders/{folio}/dispose', [StorageController::class, 'dispose']);
            });
            Route::post('service-orders/{folio}/waive-storage', [StorageController::class, 'waive'])->middleware('permission:orders.waive_storage');

            // Compras a proveedores (RF-15): AD5 proveedores y pagos, J5 pedidos, C7 recepción
            Route::get('suppliers', [PurchasingController::class, 'suppliers'])->middleware('permission:suppliers.manage,purchasing.orders,inventory.stock_in');
            Route::middleware('permission:suppliers.manage')->group(function () {
                Route::post('suppliers', [PurchasingController::class, 'saveSupplier']);
                Route::put('suppliers/{supplier}', [PurchasingController::class, 'saveSupplier'])->whereNumber('supplier');
                Route::post('purchases/{folio}/payments', [PurchasingController::class, 'pay']);
            });
            Route::middleware('permission:suppliers.manage,purchasing.orders,inventory.stock_in')->group(function () {
                Route::get('purchase-orders', [PurchasingController::class, 'orders']);
                Route::get('purchase-orders/{folio}', [PurchasingController::class, 'order']);
            });
            Route::middleware('permission:purchasing.orders')->group(function () {
                Route::post('purchase-orders', [PurchasingController::class, 'storeOrder']);
                Route::post('purchase-orders/{folio}/send', [PurchasingController::class, 'sendOrder']);
                Route::post('purchase-orders/{folio}/cancel', [PurchasingController::class, 'cancelOrder']);
            });
            Route::middleware('permission:inventory.stock_in')->group(function () {
                Route::post('purchase-orders/{folio}/receive', [PurchasingController::class, 'receiveOrder']);
                Route::post('purchases', [PurchasingController::class, 'storePurchase']);
            });
            Route::middleware('permission:suppliers.manage,inventory.stock_in')->group(function () {
                Route::get('purchases', [PurchasingController::class, 'purchasesIndex']);
                Route::get('purchases/{folio}', [PurchasingController::class, 'purchase']);
            });
        });
    });

    // ── Portal Cliente ─────────────────────────────────────────────────
    Route::prefix('portal')->middleware(['auth:sanctum', 'actor:customer'])->group(function () {
        Route::get('me', [CustomerAuthController::class, 'me']);
        Route::post('logout', [CustomerAuthController::class, 'logout']);
        Route::put('password', [CustomerAuthController::class, 'changePassword']);
        Route::put('security-question', [PasswordRecoveryController::class, 'setQuestion']);

        Route::get('sessions', [SessionController::class, 'index']);
        Route::delete('sessions', [SessionController::class, 'destroyOthers']);
        Route::delete('sessions/{session}', [SessionController::class, 'destroy'])->whereNumber('session');

        // P1 / P2 · RF-06: solo después de crear su propia contraseña
        Route::middleware('password.changed')->group(function () {
            Route::get('orders', [PortalOrderController::class, 'index']);
            Route::get('orders/{folio}', [PortalOrderController::class, 'show']);
            Route::post('orders/{folio}/rating', [PortalOrderController::class, 'rate']);

            // Presupuesto: ver, aprobar o rechazar (RF-07)
            Route::get('orders/{folio}/quote', [PortalQuoteController::class, 'show']);
            Route::post('quotes/{folio}/approve', [PortalQuoteController::class, 'approve']);
            Route::post('quotes/{folio}/reject', [PortalQuoteController::class, 'reject']);

            // P3 Garantía, solo si se solicita (RF-11)
            Route::get('orders/{folio}/warranty', [PortalWarrantyController::class, 'show']);
            Route::post('orders/{folio}/warranty', [PortalWarrantyController::class, 'store']);
            Route::post('warranties/{folio}/answer', [PortalWarrantyController::class, 'answer']);

            // P5 Chat con el jefe de técnicos (RF-12)
            Route::get('chat', [PortalChatController::class, 'index']);
            Route::post('chat', [PortalChatController::class, 'store']);
            Route::get('chat/{conversation}/messages', [PortalChatController::class, 'messages'])->whereNumber('conversation');
            Route::post('chat/{conversation}/messages', [PortalChatController::class, 'send'])->whereNumber('conversation');

            // Pre-diagnóstico con IA: orientativo, sin precios; límite estricto por cliente
            Route::get('ai/status', [PortalAiController::class, 'status']);
            Route::post('ai/pre-diagnosis', [PortalAiController::class, 'preDiagnosis'])->middleware('throttle:ai-portal');

            // P4.2 Autofacturación (RF-16, simulada)
            Route::get('tax-profiles', [PortalInvoiceController::class, 'profiles']);
            Route::post('tax-profiles', [PortalInvoiceController::class, 'storeProfile']);
            Route::get('invoices', [PortalInvoiceController::class, 'index']);
            Route::post('invoices', [PortalInvoiceController::class, 'store']);
            Route::get('invoices/{id}/xml', [PortalInvoiceController::class, 'xml'])->whereNumber('id');
        });
    });

    // P4 Información de la sucursal: pública (dirección y horario, riesgo R14)
    Route::get('portal/info', [PortalOrderController::class, 'info']);
});
