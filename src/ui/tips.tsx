/**
 * „Podporiť projekt“: one-time tips through the stores' own payment (Apple's in-app purchase,
 * Google Play Billing) – the stores don't allow other ways to pay a developer from inside an app.
 * Nothing is unlocked by a tip and nothing about it leaves the phone except what the store itself
 * handles; there is no server.
 *
 * The products are consumables (they can be bought again) and must exist in App Store Connect and
 * Play Console with exactly these ids – see docs/testflight.md and docs/google-play.md. Until they
 * do, or in builds without the payment module (anything built before 1.0, Expo Go, the web), the
 * section simply doesn't show.
 */
import { requireOptionalNativeModule } from 'expo';
import type { Purchase } from 'expo-iap';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { Button, Card, Row, SectionTitle, Txt } from './components';
import { space, useColors } from './theme';

export const TIP_PRODUCTS = ['podpora_mala', 'podpora_stredna', 'podpora_velka'];

type Iap = typeof import('expo-iap');
type TipState = 'idle' | 'buying' | 'pending' | 'thanks' | 'error';

/** The native module exists only in builds made after it was added; older builds get no section. */
const available = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoIap');
const iap = (): Iap => require('expo-iap');

const isTip = (p: Purchase) => TIP_PRODUCTS.includes(p.productId);

// The store connection and its listeners live as long as the app, not the screen: a purchase that
// completes after the student left O aplikácii still gets finished (Google refunds unfinished ones).
let connection: Promise<boolean> | null = null;
const listeners = new Set<(state: TipState) => void>();
const emit = (state: TipState) => listeners.forEach((l) => l(state));

async function finish(purchase: Purchase): Promise<void> {
  await iap().finishTransaction({ purchase, isConsumable: true });
}

function connect(): Promise<boolean> {
  if (!available) return Promise.resolve(false);
  connection ??= (async () => {
    const { initConnection, purchaseUpdatedListener, purchaseErrorListener, getAvailablePurchases } = iap();
    await initConnection();
    purchaseUpdatedListener((purchase: Purchase) => {
      if (!isTip(purchase)) return;
      // Ask to Buy (a parent approves on their phone) and slow payment methods arrive as pending.
      if (purchase.purchaseState === 'pending') return emit('pending');
      if (purchase.purchaseState !== 'purchased') return;
      finish(purchase).then(
        () => emit('thanks'),
        () => emit('error'),
      );
    });
    purchaseErrorListener((error) => emit(error.code === 'user-cancelled' ? 'idle' : 'error'));
    // Tips paid earlier but never finished (the app was closed in between).
    const open = await getAvailablePurchases().catch(() => [] as Purchase[]);
    await Promise.all(open.filter((p) => isTip(p) && p.purchaseState === 'purchased').map((p) => finish(p).catch(() => undefined)));
    return true;
  })().catch(() => {
    connection = null;
    return false;
  });
  return connection;
}

interface TipProduct {
  id: string;
  price: string;
}

function useTips() {
  const [products, setProducts] = useState<TipProduct[]>([]);
  const [state, setState] = useState<TipState>('idle');

  useEffect(() => {
    let alive = true;
    listeners.add(setState);
    connect()
      .then(async (ok) => {
        if (!ok) return;
        const found = ((await iap().fetchProducts({ skus: TIP_PRODUCTS, type: 'in-app' })) ?? []) as { id: string; displayPrice: string }[];
        const byId = new Map(found.map((p) => [p.id, p.displayPrice]));
        if (alive) setProducts(TIP_PRODUCTS.filter((id) => byId.has(id)).map((id) => ({ id, price: byId.get(id)! })));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      listeners.delete(setState);
    };
  }, []);

  const buy = (sku: string) => {
    setState('buying');
    iap()
      .requestPurchase({ request: { apple: { sku }, google: { skus: [sku] } }, type: 'in-app' })
      .catch(() => setState('error'));
  };

  return { products, state, buy };
}

/** The section in O aplikácii; renders nothing until the store has the tip products. */
export function SupportSection() {
  const c = useColors();
  const { products, state, buy } = useTips();
  if (!products.length) return null;
  const store = Platform.OS === 'ios' ? 'App Store' : 'Google Play';
  return (
    <>
      <SectionTitle>Podporiť projekt</SectionTitle>
      <Card>
        <Txt>
          Aplikácia je zadarmo, bez reklám a bez registrácie – a taká zostane pre všetkých. Vzniká vo voľnom čase. Ak ti
          pomáha a chceš (možno spolu s rodičmi) podporiť jej ďalší vývoj, môžeš jednorazovo prispieť. Nič sa tým
          neodomyká.
        </Txt>
        <Row style={{ gap: space.sm }}>
          {products.map((p) => (
            <Button key={p.id} title={p.price} kind="secondary" disabled={state === 'buying'} style={{ flex: 1 }} onPress={() => buy(p.id)} />
          ))}
        </Row>
        {state === 'thanks' && <Txt color={c.successText}>Ďakujeme za podporu!</Txt>}
        {state === 'pending' && <Txt muted>Platba čaká na schválenie – napríklad rodičom.</Txt>}
        {state === 'error' && <Txt color={c.dangerText}>Platba sa nepodarila. Skús to neskôr.</Txt>}
        <Txt variant="caption" muted>
          Platbu spracúva {store}, nie my – údaje o tvojej karte nevidíme.
        </Txt>
      </Card>
    </>
  );
}
