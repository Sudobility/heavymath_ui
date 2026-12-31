import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { AuthStatus, type WalletConnection } from '@sudobility/heavymath_lib';
import { setWalletEnvironmentDetector } from '@sudobility/ui/components/web3';
import { ConnectedWalletMenu, WalletConnectionModal } from '../src';
import { renderWithHost } from './render';

// The wallet dialogs on the real screens of `@sudobility/ui/components/web3`
// (wallet.test.tsx covers the dialog's own logic against stand-ins).
type Connector = WalletConnection['connectors'][number];
const connectors = [
  { id: 'walletConnect', name: 'WalletConnect' },
  { id: 'io.metamask', name: 'MetaMask', icon: 'data:image/png;base64,AA' },
  { id: 'injected', name: 'Injected' },
] as unknown as Connector[];
const wallet = () => ({
  appName: 'Heavymath',
  address: undefined as string | undefined,
  status: AuthStatus.Disconnected as AuthStatus,
  connectors,
  activeConnector: undefined as Connector | undefined,
  connect: vi.fn(),
  disconnect: vi.fn(),
  signVerificationMessage: vi.fn(),
});
const environment = (supportsExtensions: boolean, hasBuiltInWallet: boolean) =>
  setWalletEnvironmentDetector(() => ({
    supportsExtensions,
    hasBuiltInWallet,
  }));
const walletButton = (name: string) =>
  screen.queryByRole('button', {
    name: `Connect ${name} wallet for Ethereum network`,
  });

afterEach(() => setWalletEnvironmentDetector(null));

describe('WalletConnectionModal on the wallet screens', () => {
  it('offers the wallets the environment can reach', () => {
    environment(true, false);
    const view = renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={wallet()} />
    );
    expect(walletButton('MetaMask')).toBeInTheDocument();
    expect(walletButton('WalletConnect')).toBeInTheDocument();
    expect(walletButton('Browser Wallet')).toBeNull();
    // The connector's own icon.
    expect(screen.getByAltText('metamask wallet')).toHaveAttribute(
      'src',
      'data:image/png;base64,AA'
    );
    view.unmount();

    // A browser with a wallet of its own (Brave, Opera).
    environment(true, true);
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={wallet()} />
    );
    expect(walletButton('Browser Wallet')).toBeInTheDocument();
  });

  it('offers WalletConnect alone where no extension can run', () => {
    // What React Native answers, and a phone's or Safari's browser.
    environment(false, false);
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={wallet()} />
    );
    expect(walletButton('WalletConnect')).toBeInTheDocument();
    expect(walletButton('MetaMask')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Solana/ }));
    expect(
      screen.getByText('Solana wallets require browser extension support')
    ).toBeInTheDocument();
  });

  it('connects the wallet pressed', async () => {
    environment(true, false);
    const host = wallet();
    renderWithHost(
      <WalletConnectionModal isOpen onClose={() => {}} wallet={host} />
    );
    fireEvent.click(walletButton('MetaMask')!);
    await waitFor(() => expect(host.connect).toHaveBeenCalledWith(1));
  });

  it('shows the connected wallet and signs on the verify step', async () => {
    const host = wallet();
    host.address = '0x1234567890abcdef1234567890abcdef12345678';
    host.status = AuthStatus.Connected;
    host.activeConnector = connectors[1];
    host.signVerificationMessage.mockResolvedValue(true);
    const onClose = vi.fn();
    renderWithHost(
      <WalletConnectionModal isOpen onClose={onClose} wallet={host} />
    );
    expect(screen.getByText(host.address)).toBeInTheDocument();
    expect(screen.getAllByAltText('MetaMask wallet')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Sign Message' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});

describe('ConnectedWalletMenu on the wallet menu', () => {
  it('shows the address and status, and opens the menu', () => {
    const navigate = vi.fn();
    renderWithHost(
      <ConnectedWalletMenu
        walletAddress='0x1234567890abcdef1234567890abcdef12345678'
        authStatus={AuthStatus.Verified}
        onDisconnect={() => {}}
      />,
      { navigate }
    );
    expect(screen.getByText('0x1234...5678')).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Portfolio/ })).toBeNull();
    fireEvent.click(screen.getAllByRole('button')[0]);
    fireEvent.click(screen.getByRole('button', { name: /Portfolio/ }));
    expect(navigate).toHaveBeenLastCalledWith('/portfolio');
  });
});
