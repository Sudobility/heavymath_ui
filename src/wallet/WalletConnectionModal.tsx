import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { ChainType } from '@sudobility/types';
import { Box, Heading, Logo, Modal, Text } from '@sudobility/ui/components';
import { AuthStatus, type WalletConnection } from '@sudobility/heavymath_lib';

type Connector = WalletConnection['connectors'][number];
import { useTexts } from '../host';
import {
  WalletConnectScreen,
  WalletIcon,
  WalletVerifyScreen,
  detectWalletEnvironment,
  type WalletOption,
} from '@sudobility/ui/components/web3';

// Helper to get connector display name
const getConnectorName = (
  connector: Connector,
  unknownWalletLabel = 'unknown-wallet'
): string => {
  if (connector.id === 'metaMask' || connector.id === 'io.metamask') {
    return 'MetaMask';
  }
  if (
    connector.id === 'coinbaseWalletSDK' ||
    connector.id === 'coinbaseWallet'
  ) {
    return 'Coinbase Wallet';
  }
  if (connector.id === 'walletConnect') {
    return 'WalletConnect';
  }
  if (connector.id === 'injected') {
    return 'Browser Wallet';
  }
  if (connector.name === 'MetaMask') return 'MetaMask';
  if (connector.name === 'WalletConnect') return 'WalletConnect';
  if (connector.name === 'Coinbase Wallet') return 'Coinbase Wallet';
  if (connector.name === 'Injected' || connector.name === 'Browser Wallet') {
    return 'Browser Wallet';
  }
  return connector.name || unknownWalletLabel;
};

export interface WalletConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * The wallets on offer and the connect / sign / disconnect actions:
   * `useWalletConnection()` of `@sudobility/heavymath_lib`.
   */
  wallet: WalletConnection;
  /** Optional social login section rendered above wallet connectors */
  socialLoginSection?: ReactNode;
}

/**
 * The connect dialog: pick a wallet, then sign a message to verify it.
 */
export function WalletConnectionModal({
  isOpen,
  onClose,
  wallet,
  socialLoginSection,
}: WalletConnectionModalProps) {
  const texts = useTexts();
  const {
    appName,
    address,
    status,
    signVerificationMessage,
    connectors,
    connect,
    activeConnector,
    disconnect: wagmiDisconnect,
  } = wallet;

  const [step, setStep] = useState<'connect' | 'sign'>('connect');
  const [error, setError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState<string | null>(null);
  const [connectedWalletProvider, setConnectedWalletProvider] = useState<
    string | null
  >(null);
  const [activeTab, setActiveTab] = useState<'ethereum' | 'solana'>('ethereum');
  const [environment] = useState(detectWalletEnvironment);
  const browserSupportsExtensions = environment.supportsExtensions;
  const hasDesktopWallet = environment.hasBuiltInWallet;

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStep('connect');
      setError(null);
      setIsSigning(false);
      setConnectingWallet(null);
      setConnectedWalletProvider(null);
      setActiveTab('ethereum');
    }
  }, [isOpen]);

  // Handle navigation based on status
  useEffect(() => {
    if (!isOpen) return;

    if (status === AuthStatus.Verified) {
      onClose();
    } else if (status === AuthStatus.Connected && step !== 'sign') {
      setStep('sign');
      if (activeConnector) {
        setConnectedWalletProvider(
          getConnectorName(activeConnector, texts.fallbacks.unknownWallet)
        );
      }
      setConnectingWallet(null);
    } else if (status === AuthStatus.Disconnected && step !== 'connect') {
      setStep('connect');
      setConnectingWallet(null);
      setConnectedWalletProvider(null);
    }
  }, [status, step, activeConnector, isOpen, onClose, texts]);

  // Reset connection
  const resetConnection = useCallback(async () => {
    try {
      await wagmiDisconnect();
      setStep('connect');
      setError(null);
      setIsSigning(false);
      setConnectingWallet(null);
      setConnectedWalletProvider(null);
    } catch (err) {
      console.error('Error resetting connection:', err);
      setStep('connect');
      setError(null);
      setConnectingWallet(null);
      setConnectedWalletProvider(null);
    }
  }, [wagmiDisconnect]);

  // Handle wallet selection - stable reference
  const handleWalletSelect = useCallback(
    async (walletName: string, connectorIndex: number) => {
      setError(null);
      setConnectingWallet(walletName);

      try {
        await connect(connectorIndex);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message.toLowerCase() : '';
        const isCancellation =
          errorMessage.includes('user rejected') ||
          errorMessage.includes('user denied') ||
          errorMessage.includes('cancelled') ||
          errorMessage.includes('canceled');

        if (isCancellation) {
          setConnectingWallet(null);
          setError(null);
        } else {
          console.error('Failed to connect wallet:', err);
          setConnectingWallet(null);
          setError(texts.errors.failedToConnect);
        }
      }
    },
    [connect, texts]
  );

  // Build stable wallet options - only rebuild when connectors array identity changes
  const walletOptionsBase = useMemo(() => {
    const seenWallets = new Set<string>();
    const uniqueConnectors = connectors.filter(connector => {
      const walletName = getConnectorName(
        connector,
        texts.fallbacks.unknownWallet
      );

      // Only show Browser Wallet on desktop when browser has built-in wallet
      if (walletName === 'Browser Wallet') {
        if (!hasDesktopWallet) {
          return false;
        }
      }

      // If browser doesn't support extensions, only show WalletConnect
      if (!browserSupportsExtensions && walletName !== 'WalletConnect') {
        return false;
      }

      // Skip duplicates
      if (seenWallets.has(walletName)) return false;
      seenWallets.add(walletName);
      return true;
    });

    // Sort: Browser Wallet first (if desktop), MetaMask second, Coinbase third, WalletConnect last
    const sortedConnectors = [...uniqueConnectors].sort((a, b) => {
      const nameA = getConnectorName(a, texts.fallbacks.unknownWallet);
      const nameB = getConnectorName(b, texts.fallbacks.unknownWallet);

      // Browser Wallet always first (only on desktop when detected)
      if (hasDesktopWallet) {
        if (nameA === 'Browser Wallet') return -1;
        if (nameB === 'Browser Wallet') return 1;
      }

      // MetaMask second
      if (nameA === 'MetaMask') return -1;
      if (nameB === 'MetaMask') return 1;

      // Coinbase Wallet third
      if (nameA === 'Coinbase Wallet') return -1;
      if (nameB === 'Coinbase Wallet') return 1;

      // WalletConnect always last
      if (nameA === 'WalletConnect') return 1;
      if (nameB === 'WalletConnect') return -1;

      return 0;
    });

    return sortedConnectors.map(connector => {
      const walletName = getConnectorName(
        connector,
        texts.fallbacks.unknownWallet
      );
      const originalIndex = connectors.indexOf(connector);
      return {
        id: connector.id,
        name: walletName,
        available: true,
        chainType: 'evm' as const,
        connector,
        originalIndex,
      };
    });
  }, [connectors, hasDesktopWallet, browserSupportsExtensions, texts]);

  // Build final wallet options with connecting state and click handlers
  const evmWallets: WalletOption[] = useMemo(() => {
    return walletOptionsBase.map(wallet => ({
      id: wallet.id,
      name: wallet.name,
      available: wallet.available,
      connecting: connectingWallet === wallet.name,
      chainType: wallet.chainType,
      connector: wallet.connector,
      onClick: () => handleWalletSelect(wallet.name, wallet.originalIndex),
    }));
  }, [walletOptionsBase, connectingWallet, handleWalletSelect]);

  // Build Solana wallet options
  const solanaWallets: WalletOption[] = useMemo(
    () => [
      {
        id: 'phantom',
        name: texts.walletNames.phantom,
        available: true,
        connecting: connectingWallet === 'Phantom',
        chainType: 'solana' as const,
        onClick: () => {
          // Solana wallet connection not implemented yet
          setError(texts.errors.solanaNotSupported);
        },
      },
      {
        id: 'solflare',
        name: texts.walletNames.solflare,
        available: true,
        connecting: connectingWallet === 'Solflare',
        chainType: 'solana' as const,
        onClick: () => {
          // Solana wallet connection not implemented yet
          setError(texts.errors.solanaNotSupported);
        },
      },
    ],
    [texts, connectingWallet]
  );

  // Handle sign message
  const handleSignMessage = async () => {
    setIsSigning(true);
    setError(null);

    try {
      const signed = await signVerificationMessage();

      if (signed) {
        onClose();
      } else {
        setError(texts.errors.defaultSigningError);
      }
    } catch (err: unknown) {
      console.error('Signing error:', err);
      const errorString = err instanceof Error ? err.message.toLowerCase() : '';

      if (
        errorString.includes('rejected') ||
        errorString.includes('cancelled') ||
        errorString.includes('canceled') ||
        errorString.includes('denied')
      ) {
        setError(texts.errors.signingCanceled);
      } else {
        setError(texts.errors.defaultSigningError);
      }
    } finally {
      setIsSigning(false);
    }
  };

  const handleClose = () => {
    // If connected but not verified, disconnect before closing
    if (status === AuthStatus.Connected) {
      wagmiDisconnect();
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size='medium'
      showCloseButton={true}
      closeOnOverlayClick={true}
    >
      <Box className='p-6'>
        <Box className='text-center mb-8'>
          <Box className='flex flex-row justify-center mb-6'>
            <Logo size='lg' logoText={appName} />
          </Box>
          <Box className='flex flex-row items-center justify-center gap-3 mb-2'>
            {step === 'sign' && connectedWalletProvider && activeConnector ? (
              <WalletIcon
                wallet={connectedWalletProvider}
                connector={activeConnector}
                className='w-8 h-8'
              />
            ) : null}
            <Heading
              level={1}
              size='2xl'
              weight='bold'
              className='text-2xl tracking-normal text-foreground'
            >
              {step === 'connect'
                ? texts.pageTitle.connect
                : texts.pageTitle.verify}
            </Heading>
          </Box>
          <Text align='center' className='text-base text-muted-foreground'>
            {step === 'connect'
              ? texts.pageDescription.connect
              : texts.pageDescription.verify}
          </Text>
        </Box>

        {step === 'connect' ? (
          <>
            {socialLoginSection ? (
              <>
                {socialLoginSection}
                <Box className='flex flex-row items-center gap-3 my-4'>
                  <Box className='flex-1 border-t border-border'>{null}</Box>
                  <Text
                    as='span'
                    className='text-xs text-muted-foreground uppercase font-medium'
                  >
                    {texts.socialLogin.dividerText}
                  </Text>
                  <Box className='flex-1 border-t border-border'>{null}</Box>
                </Box>
              </>
            ) : null}
            <WalletConnectScreen
              evmWallets={evmWallets}
              solanaWallets={solanaWallets}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              connectingWallet={connectingWallet}
              isAutoConnecting={false}
              error={error}
              browserSupportsExtensions={browserSupportsExtensions}
              labels={{
                ethereum: texts.tabLabels.ethereum,
                solana: texts.tabLabels.solana,
                available: texts.walletStatus.available,
                notAvailable: texts.walletStatus.notAvailable,
                noWalletText: texts.noWalletLinks.noWallet,
                installMetaMask: texts.noWalletLinks.installMetaMask,
                installPhantom: texts.noWalletLinks.installPhantom,
                autoConnectTitle: texts.walletBrowserAutoConnect.title,
                autoConnectDescription:
                  texts.walletBrowserAutoConnect.description,
                extensionsNotSupported:
                  texts.browserCompatibility.extensionsNotSupported,
                useChromeForSolana:
                  texts.browserCompatibility.useChromeForSolana,
              }}
            />
          </>
        ) : (
          <WalletVerifyScreen
            walletAddress={address || ''}
            chainType={ChainType.EVM}
            walletProvider={connectedWalletProvider || undefined}
            walletConnector={activeConnector}
            isSigning={isSigning}
            error={error}
            onSign={handleSignMessage}
            onUseDifferentWallet={resetConnection}
            labels={{
              pageTitle: texts.pageTitle.verify,
              pageDescription: texts.pageDescription.verify,
              connectedWalletLabel:
                texts.verificationSection.connectedWalletLabel,
              ethereumChainLabel: texts.verificationSection.ethereumChainLabel,
              solanaChainLabel: texts.verificationSection.solanaChainLabel,
              signInEthereumTitle:
                texts.verificationSection.signInEthereumTitle,
              signInEthereumDescription:
                texts.verificationSection.signInEthereumDescription,
              signInSolanaTitle: texts.verificationSection.signInSolanaTitle,
              signInSolanaDescription:
                texts.verificationSection.signInSolanaDescription,
              signMessageButton: texts.verificationSection.signMessageButton,
              signingButton: texts.verificationSection.signingButton,
              useDifferentWallet: texts.verificationSection.useDifferentWallet,
            }}
          />
        )}
      </Box>
    </Modal>
  );
}
