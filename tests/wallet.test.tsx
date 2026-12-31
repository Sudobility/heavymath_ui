import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { AuthStatus, type WalletConnection } from '@sudobility/heavymath_lib';
import {
  ConnectedWalletMenu,
  DealerAccessRequired,
  WalletConnectionModal,
} from '../src';
import { renderWithHost } from './render';

// The wallet layer, as `useWalletConnection` of the lib returns it.
type Connector = WalletConnection['connectors'][number];
const connectors = [
  { id: 'walletConnect', name: 'WalletConnect' },
  { id: 'io.metamask', name: 'MetaMask' },
  { id: 'injected', name: 'Injected' },
  { id: 'metaMask', name: 'MetaMask' },
] as unknown as Connector[];
const wallet = {
  appName: 'Heavymath',
  address: undefined as string | undefined,
  status: AuthStatus.Disconnected as AuthStatus,
  connectors,
  activeConnector: undefined as Connector | undefined,
  connect: vi.fn(),
  disconnect: vi.fn(),
  signVerificationMessage: vi.fn(),
};

// The wallet screens are `@sudobility/ui/components/web3`; a stand-in shows
// what the shared dialog hands to them (wallet.screens.test.tsx renders the
// real ones).
vi.mock('@sudobility/ui/components/web3', () => ({
  detectWalletEnvironment: () => ({
    supportsExtensions: true,
    hasBuiltInWallet: false,
  }),
  WalletIcon: ({ wallet }: { wallet: string }) => (
    <span data-testid='wallet-icon'>{wallet}</span>
  ),
  WalletConnectScreen: ({
    evmWallets,
    error,
    labels,
  }: {
    evmWallets: { id: string; name: string; onClick: () => void }[];
    error?: string | null;
    labels: { ethereum: string };
  }) => (
    <div>
      <span>{labels.ethereum}</span>
      {error ? <span role='alert'>{error}</span> : null}
      {evmWallets.map(w => (
        <button key={w.id} onClick={w.onClick}>
          {w.name}
        </button>
      ))}
    </div>
  ),
  WalletVerifyScreen: ({
    onSign,
    onUseDifferentWallet,
    error,
    labels,
  }: {
    onSign: () => void;
    onUseDifferentWallet: () => void;
    error?: string | null;
    labels: { signMessageButton: string; useDifferentWallet: string };
  }) => (
    <div>
      {error ? <span role='alert'>{error}</span> : null}
      <button onClick={onSign}>{labels.signMessageButton}</button>
      <button onClick={onUseDifferentWallet}>
        {labels.useDifferentWallet}
      </button>
    </div>
  ),
  WalletDropdownMenu: ({
    walletAddress,
    menuItems,
    statusLabels,
    authStatus,
  }: {
    walletAddress: string;
    authStatus: string;
    statusLabels: Record<string, string>;
    menuItems: {
      id: string;
      label: string;
      onClick: () => void;
      separator?: boolean;
    }[];
  }) => (
    <div>
      <span>{walletAddress}</span>
      <span data-testid='status'>{authStatus}</span>
      <span>{statusLabels.verified}</span>
      {menuItems
        .filter(item => !item.separator)
        .map(item => (
          <button key={item.id} onClick={item.onClick}>
            {item.label}
          </button>
        ))}
    </div>
  ),
}));

beforeEach(() => {
  wallet.address = undefined;
  wallet.status = AuthStatus.Disconnected;
  wallet.activeConnector = undefined;
  wallet.signVerificationMessage.mockReset();
  wallet.connect.mockReset();
  wallet.disconnect.mockReset();
});

describe('WalletConnectionModal', () => {
  it('lists each wallet once, MetaMask first and WalletConnect last', () => {
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={{ ...wallet }} />
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Connect Your Wallet'
    );
    // No built-in browser wallet: the injected connector is left out.
    expect(
      screen
        .getAllByRole('button')
        .map(b => b.textContent)
        .filter(name => name === 'MetaMask' || name === 'WalletConnect')
    ).toEqual(['MetaMask', 'WalletConnect']);
    expect(screen.queryByText('Browser Wallet')).toBeNull();
  });

  it('connects with the connector of the wallet picked', async () => {
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={{ ...wallet }} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'WalletConnect' }));
    await waitFor(() =>
      // The index of the connector in the list the host gave.
      expect(wallet.connect).toHaveBeenCalledWith(0)
    );
  });

  it('reports a failed connection but not a cancelled one', async () => {
    wallet.connect.mockRejectedValueOnce(
      new Error('User rejected the request')
    );
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={{ ...wallet }} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'MetaMask' }));
    await waitFor(() => expect(wallet.connect).toHaveBeenCalled());
    expect(screen.queryByRole('alert')).toBeNull();

    wallet.connect.mockRejectedValueOnce(new Error('boom'));
    fireEvent.click(screen.getByRole('button', { name: 'MetaMask' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('asks for a signature once connected and closes when signed', async () => {
    wallet.address = '0x1234567890abcdef1234567890abcdef12345678';
    wallet.status = AuthStatus.Connected;
    wallet.activeConnector = connectors[1];
    wallet.signVerificationMessage.mockResolvedValue(true);
    const onClose = vi.fn();
    renderWithHost(
      <WalletConnectionModal isOpen onClose={onClose} wallet={{ ...wallet }} />
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Verify Your Wallet'
    );
    expect(screen.getByTestId('wallet-icon')).toHaveTextContent('MetaMask');
    fireEvent.click(screen.getByRole('button', { name: 'Sign Message' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('says so when signing was cancelled', async () => {
    wallet.status = AuthStatus.Connected;
    wallet.signVerificationMessage.mockRejectedValue(new Error('User denied'));
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={{ ...wallet }} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sign Message' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('disconnects when closed before the wallet is verified', () => {
    wallet.status = AuthStatus.Connected;
    const onClose = vi.fn();
    renderWithHost(
      <WalletConnectionModal isOpen onClose={onClose} wallet={{ ...wallet }} />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Use a different wallet' })
    );
    expect(wallet.disconnect).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Heavymath')).toBeInTheDocument();
  });

  it('closes itself when the wallet is verified', () => {
    wallet.status = AuthStatus.Verified;
    const onClose = vi.fn();
    renderWithHost(
      <WalletConnectionModal isOpen onClose={onClose} wallet={{ ...wallet }} />
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('shows a social login section above the wallets', () => {
    renderWithHost(
      <WalletConnectionModal
        isOpen
        onClose={() => {}}
        wallet={{ ...wallet }}
        socialLoginSection={<button>Continue with Google</button>}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Continue with Google' })
    ).toBeInTheDocument();
  });

  it('renders nothing while closed', () => {
    renderWithHost(
      <WalletConnectionModal
        isOpen={false}
        onClose={() => {}}
        wallet={{ ...wallet }}
      />
    );
    expect(screen.queryByRole('heading')).toBeNull();
  });
});

describe('ConnectedWalletMenu', () => {
  it('goes to the app pages and disconnects', () => {
    const navigate = vi.fn();
    const onDisconnect = vi.fn();
    renderWithHost(
      <ConnectedWalletMenu
        walletAddress='0xabc'
        authStatus={AuthStatus.Verified}
        onDisconnect={onDisconnect}
      />,
      { navigate }
    );
    expect(screen.getByTestId('status')).toHaveTextContent('verified');
    fireEvent.click(screen.getByRole('button', { name: 'Portfolio' }));
    expect(navigate).toHaveBeenLastCalledWith('/portfolio');
    fireEvent.click(screen.getByRole('button', { name: 'Disconnect' }));
    expect(onDisconnect).toHaveBeenCalled();
    expect(navigate).toHaveBeenLastCalledWith('/');
  });
});

describe('DealerAccessRequired', () => {
  it('links to where a Dealer NFT is obtained', () => {
    const navigate = vi.fn();
    renderWithHost(<DealerAccessRequired />, {
      href: path => `/en${path}`,
      navigate,
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Dealer access required'
    );
    const link = screen.getByRole('link', { name: 'Get a Dealer NFT' });
    expect(link).toHaveAttribute('href', '/en/become-dealer');
    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledWith('/become-dealer');
  });
});
