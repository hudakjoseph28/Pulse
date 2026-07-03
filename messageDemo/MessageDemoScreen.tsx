import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  type EntryExitAnimationFunction,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardArtThumbnail } from '@/components/CardArt';
import { SyfBarMark } from '@/components/SynchronyMark';
import {
  CONVERSATION,
  DEMO_FRIEND_TYPING_MS,
  DEMO_LINK_TYPING_MS,
  DEMO_PRE_LINK_PULSE_MS,
  DEMO_QUICK_FOLLOW_MS,
  DEMO_READ_PAUSE_MS,
  DEMO_TIMESTAMP_PAUSE_MS,
  ELI,
  GROUP_CHAT,
  NOAH_TYPING_DURATION_MS,
  type LinkPreviewData,
  type MessageItem,
  type SenderId,
} from './messageDemoData';
import { fonts, imessage, layout, motion } from './messageDemoStyles';

export interface MessageDemoScreenProps {
  onOpenPulseWebsite?: () => void;
  autoPlay?: boolean;
  /** Show Reset / Skip controls. Default false for presentation. */
  showDebugControls?: boolean;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const incomingBubbleEnter: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: {
      opacity: 0,
      transform: [{ scale: motion.incomingScaleFrom }, { translateY: motion.incomingTranslateY }],
    },
    animations: {
      opacity: withTiming(1, { duration: motion.incomingEnterMs, easing: Easing.out(Easing.cubic) }),
      transform: [
        { scale: withTiming(1, { duration: motion.incomingEnterMs, easing: Easing.out(Easing.cubic) }) },
        { translateY: withTiming(0, { duration: motion.incomingEnterMs, easing: Easing.out(Easing.cubic) }) },
      ],
    },
  };
};

const outgoingBubbleEnter: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: {
      opacity: 0,
      transform: [
        { scale: motion.outgoingScaleFrom },
        { translateY: motion.outgoingTranslateY },
        { translateX: motion.outgoingTranslateX },
      ],
    },
    animations: {
      opacity: withTiming(1, { duration: motion.outgoingSendMs, easing: Easing.out(Easing.cubic) }),
      transform: [
        { scale: withTiming(1, { duration: motion.outgoingSendMs, easing: Easing.out(Easing.cubic) }) },
        { translateY: withTiming(0, { duration: motion.outgoingSendMs, easing: Easing.out(Easing.cubic) }) },
        { translateX: withTiming(0, { duration: motion.outgoingSendMs, easing: Easing.out(Easing.cubic) }) },
      ],
    },
  };
};

const linkCardEnter: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.98 }, { translateX: -4 }] },
    animations: {
      opacity: withTiming(1, { duration: motion.linkEnterMs, easing: Easing.out(Easing.cubic) }),
      transform: [
        { scale: withTiming(1, { duration: motion.linkEnterMs, easing: Easing.out(Easing.cubic) }) },
        { translateX: withTiming(0, { duration: motion.linkEnterMs, easing: Easing.out(Easing.cubic) }) },
      ],
    },
  };
};

function ChevronLeft() {
  return (
    <View style={styles.chevronWrap}>
      <Text style={styles.chevron}>{'‹'}</Text>
      <Text style={styles.backBadge}>2</Text>
    </View>
  );
}

function HeaderIcon({ kind }: { kind: 'facetime' | 'info' }) {
  if (kind === 'facetime') {
    return (
      <View style={styles.headerIconCircle}>
        <View style={styles.facetimeLens} />
      </View>
    );
  }
  return (
    <View style={styles.headerIconCircle}>
      <Text style={styles.infoGlyph}>i</Text>
    </View>
  );
}

function GroupAvatarStack() {
  return (
    <View style={styles.groupAvatarStack}>
      <View style={[styles.groupAvatar, styles.groupAvatarBack]}>
        <Text style={styles.groupAvatarHusky}>🐾</Text>
      </View>
      <View style={[styles.groupAvatar, styles.groupAvatarFront]}>
        <Text style={styles.groupAvatarLetter}>{ELI.initials}</Text>
      </View>
    </View>
  );
}

function GroupHeader() {
  return (
    <View style={styles.headerCenter} accessibilityRole="header">
      <GroupAvatarStack />
      <Text style={styles.headerName}>{GROUP_CHAT.name}</Text>
      <Text style={styles.headerSubtitle}>{GROUP_CHAT.members}</Text>
    </View>
  );
}

function FriendTypingIndicator() {
  const dot1 = useSharedValue(0.35);
  const dot2 = useSharedValue(0.35);
  const dot3 = useSharedValue(0.35);

  useEffect(() => {
    const bounce = (sv: typeof dot1, delay: number) => {
      setTimeout(() => {
        sv.value = withRepeat(
          withSequence(
            withTiming(1, { duration: 280, easing: Easing.out(Easing.ease) }),
            withTiming(0.35, { duration: 280, easing: Easing.in(Easing.ease) }),
          ),
          -1,
          false,
        );
      }, delay);
    };
    bounce(dot1, 0);
    bounce(dot2, 120);
    bounce(dot3, 240);
  }, [dot1, dot2, dot3]);

  const s1 = useAnimatedStyle(() => ({
    opacity: dot1.value,
    transform: [{ translateY: (1 - dot1.value) * -2 }],
  }));
  const s2 = useAnimatedStyle(() => ({
    opacity: dot2.value,
    transform: [{ translateY: (1 - dot2.value) * -2 }],
  }));
  const s3 = useAnimatedStyle(() => ({
    opacity: dot3.value,
    transform: [{ translateY: (1 - dot3.value) * -2 }],
  }));

  return (
    <Animated.View entering={FadeIn.duration(120)} style={styles.incomingRow}>
      <View style={styles.typingBubble}>
        <View style={styles.typingDots}>
          <Animated.View style={[styles.typingDot, s1]} />
          <Animated.View style={[styles.typingDot, s2]} />
          <Animated.View style={[styles.typingDot, s3]} />
        </View>
      </View>
    </Animated.View>
  );
}

function TextBubble({
  sender,
  text,
  fresh,
  showSender,
}: {
  sender: SenderId;
  text: string;
  fresh?: boolean;
  showSender?: boolean;
}) {
  const outgoing = sender === 'noah';
  const entering = fresh ? (outgoing ? outgoingBubbleEnter : incomingBubbleEnter) : undefined;

  return (
    <Animated.View
      entering={entering}
      style={[styles.bubbleRow, outgoing ? styles.outgoingRow : styles.incomingRow]}
    >
      {showSender && !outgoing ? (
        <Text style={styles.senderLabel}>{ELI.displayName}</Text>
      ) : null}
      <View style={[styles.bubble, outgoing ? styles.outgoingBubble : styles.incomingBubble]}>
        <Text style={[styles.bubbleText, outgoing ? styles.outgoingText : styles.incomingText]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

function LinkPreviewCard({
  preview,
  onPress,
  pulsing,
  pressed,
  fresh,
}: {
  preview: LinkPreviewData;
  onPress: () => void;
  pulsing: boolean;
  pressed: boolean;
  fresh?: boolean;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (pulsing) {
      scale.value = withRepeat(
        withSequence(
          withTiming(motion.linkPulseScale, { duration: motion.linkPulseMs, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: motion.linkPulseMs, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    } else {
      scale.value = withTiming(1, { duration: 160 });
    }
  }, [pulsing, scale]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View entering={fresh ? linkCardEnter : undefined} style={styles.incomingRow}>
      <Animated.View style={[styles.linkOuter, pulseStyle, pressed && styles.linkPressed]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="link"
          accessibilityLabel={`${preview.title}. ${preview.subtitle}`}
          style={({ pressed: isPressed }) => [styles.linkPressable, isPressed && styles.linkPressed]}
        >
          <View style={styles.linkPreviewHero}>
            <LinearGradient
              colors={['#000E2F', '#06122B', '#030814']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.linkPreviewHeroContent}>
              <CardArtThumbnail firstName="Noah" scale={0.46} />
            </View>
          </View>
          <View style={styles.linkMeta}>
            <View style={styles.linkIconBox}>
              <SyfBarMark height={22} variant="yellow" />
            </View>
            <View style={styles.linkCopy}>
              <Text style={styles.linkTitle}>{preview.title}</Text>
              <Text style={styles.linkSubtitle}>{preview.subtitle}</Text>
              <Text style={styles.linkUrl}>{preview.url}</Text>
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function TimestampSeparator({ label }: { label: string }) {
  return (
    <Animated.View entering={FadeIn.duration(180)} style={styles.timestampWrap}>
      <Text style={styles.timestampText}>{label}</Text>
    </Animated.View>
  );
}

function InputBar({ bottomInset, draft }: { bottomInset: number; draft: string }) {
  const hasDraft = draft.length > 0;

  return (
    <View style={[styles.inputBar, { paddingBottom: Math.max(bottomInset, 8) }]}>
      <View style={styles.inputRow}>
        <View style={styles.plusButton}>
          <Text style={styles.plusGlyph}>+</Text>
        </View>
        <View style={[styles.inputField, hasDraft && styles.inputFieldActive]}>
          {hasDraft ? (
            <Text style={styles.inputDraft} numberOfLines={4}>
              {draft}
            </Text>
          ) : (
            <Text style={styles.inputPlaceholder}>iMessage</Text>
          )}
        </View>
        <View style={styles.trailingInputIcons}>
          {hasDraft ? (
            <View style={styles.sendButton}>
              <Text style={styles.sendArrow}>↑</Text>
            </View>
          ) : (
            <>
              <Text style={styles.micGlyph}>⌁</Text>
              <View style={styles.appStoreDot}>
                <Text style={styles.appStoreA}>A</Text>
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

function OpeningOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.overlay}>
      <View style={styles.overlayCard}>
        <SyfBarMark height={28} variant="yellow" />
        <Text style={styles.overlayTitle}>Opening Pulse by Synchrony...</Text>
      </View>
    </Animated.View>
  );
}

function DebugControls({
  onReset,
  onSkipToLink,
  bottomInset,
}: {
  onReset: () => void;
  onSkipToLink: () => void;
  bottomInset: number;
}) {
  return (
    <View style={[styles.debugControls, { bottom: bottomInset + 72 }]} pointerEvents="box-none">
      <Pressable onPress={onReset} style={styles.debugButton} hitSlop={8}>
        <Text style={styles.debugButtonText}>Reset</Text>
      </Pressable>
      <Pressable onPress={onSkipToLink} style={styles.debugButton} hitSlop={8}>
        <Text style={styles.debugButtonText}>Skip</Text>
      </Pressable>
    </View>
  );
}

export function MessageDemoScreen({
  onOpenPulseWebsite,
  autoPlay = true,
  showDebugControls = false,
}: MessageDemoScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const playbackToken = useRef(0);

  const [visibleMessages, setVisibleMessages] = useState<MessageItem[]>([]);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [friendTyping, setFriendTyping] = useState(false);
  const [inputDraft, setInputDraft] = useState('');
  const [linkPulsing, setLinkPulsing] = useState(false);
  const [linkPressed, setLinkPressed] = useState(false);
  const [opening, setOpening] = useState(false);

  const linkIndex = CONVERSATION.findIndex((m) => m.kind === 'link');

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const appendMessage = useCallback(
    (item: MessageItem) => {
      setFreshId(item.id);
      setVisibleMessages((prev) => [...prev, item]);
      scrollToEnd();
    },
    [scrollToEnd],
  );

  const typeNoahMessage = useCallback(
    async (item: Extract<MessageItem, { kind: 'text' }>, token: number) => {
      if (playbackToken.current !== token) return;

      const { text } = item;
      const charDelay = Math.max(35, Math.floor(NOAH_TYPING_DURATION_MS / text.length));

      setInputDraft('');
      for (let i = 0; i < text.length; i += 1) {
        if (playbackToken.current !== token) return;
        setInputDraft(text.slice(0, i + 1));
        scrollToEnd();
        await sleep(charDelay);
      }

      if (playbackToken.current !== token) return;
      setInputDraft('');
      appendMessage(item);
      await sleep(DEMO_READ_PAUSE_MS);
    },
    [appendMessage, scrollToEnd],
  );

  const showFriendTyping = useCallback(
    async (token: number, duration = DEMO_FRIEND_TYPING_MS) => {
      setFriendTyping(true);
      scrollToEnd();
      await sleep(duration);
      if (playbackToken.current !== token) return;
      setFriendTyping(false);
    },
    [scrollToEnd],
  );

  const runPlayback = useCallback(
    async (startIndex = 0) => {
      const token = ++playbackToken.current;
      setLinkPulsing(false);
      setLinkPressed(false);
      setOpening(false);
      setFriendTyping(false);
      setInputDraft('');
      setVisibleMessages(startIndex > 0 ? CONVERSATION.slice(0, startIndex) : []);
      setFreshId(null);

      if (startIndex >= CONVERSATION.length) return;

      for (let i = startIndex; i < CONVERSATION.length; i += 1) {
        if (playbackToken.current !== token) return;

        const item = CONVERSATION[i];

        if (item.kind === 'timestamp') {
          appendMessage(item);
          await sleep(DEMO_TIMESTAMP_PAUSE_MS);
          continue;
        }

        if (item.kind === 'text' && item.sender === 'eli' && item.typingBefore) {
          await showFriendTyping(token, DEMO_FRIEND_TYPING_MS);
          if (playbackToken.current !== token) return;
        }

        if (item.kind === 'link' && item.typingBefore) {
          await showFriendTyping(token, DEMO_LINK_TYPING_MS);
          if (playbackToken.current !== token) return;
        }

        if (item.kind === 'text' && item.sender === 'noah') {
          await typeNoahMessage(item, token);
          if (playbackToken.current !== token) return;

          if (i === CONVERSATION.length - 1) {
            await sleep(DEMO_PRE_LINK_PULSE_MS);
            if (playbackToken.current === token) setLinkPulsing(true);
          }
          continue;
        }

        appendMessage(item);

        const next = CONVERSATION[i + 1];
        const quickFollow =
          item.kind === 'text' &&
          item.sender === 'eli' &&
          next?.kind === 'text' &&
          next.sender === 'eli';
        await sleep(quickFollow ? DEMO_QUICK_FOLLOW_MS : DEMO_READ_PAUSE_MS);
      }
    },
    [appendMessage, showFriendTyping, typeNoahMessage],
  );

  useEffect(() => {
    if (!autoPlay) return;
    runPlayback(0);
    return () => {
      playbackToken.current += 1;
    };
  }, [autoPlay, runPlayback]);

  useEffect(() => {
    scrollToEnd();
  }, [visibleMessages.length, friendTyping, inputDraft, scrollToEnd]);

  const handleOpenPulse = useCallback(() => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setLinkPressed(true);
    setLinkPulsing(false);
    setOpening(true);
    console.log('Open Pulse website');
    onOpenPulseWebsite?.();
    // TODO: Route to Pulse landing website screen in next demo step
  }, [onOpenPulseWebsite]);

  const handleReset = useCallback(() => {
    playbackToken.current += 1;
    runPlayback(0);
  }, [runPlayback]);

  const handleSkipToLink = useCallback(() => {
    playbackToken.current += 1;
    setFriendTyping(false);
    setInputDraft('');
    const throughLink = linkIndex >= 0 ? linkIndex + 1 : CONVERSATION.length;
    setVisibleMessages(CONVERSATION.slice(0, throughLink));
    setFreshId(linkIndex >= 0 ? CONVERSATION[linkIndex].id : null);
    setLinkPulsing(true);
    scrollToEnd();
  }, [linkIndex, scrollToEnd]);

  const renderMessage = (item: MessageItem) => {
    const fresh = item.id === freshId;

    if (item.kind === 'timestamp') {
      return <TimestampSeparator key={item.id} label={item.label} />;
    }
    if (item.kind === 'text') {
      return (
        <TextBubble
          key={item.id}
          sender={item.sender}
          text={item.text}
          fresh={fresh}
          showSender={item.sender === 'eli'}
        />
      );
    }
    return (
      <LinkPreviewCard
        key={item.id}
        preview={item.preview}
        onPress={handleOpenPulse}
        pulsing={linkPulsing}
        pressed={linkPressed}
        fresh={fresh}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={imessage.statusBar} />
      <View style={[styles.deviceFrame, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={styles.headerSide}>
            <ChevronLeft />
          </View>
          <View style={styles.headerCenterWrap}>
            <GroupHeader />
          </View>
          <View style={[styles.headerSide, styles.headerSideRight]}>
            <HeaderIcon kind="facetime" />
            <HeaderIcon kind="info" />
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {visibleMessages.map(renderMessage)}
          {friendTyping ? <FriendTypingIndicator /> : null}
        </ScrollView>

        <InputBar bottomInset={insets.bottom} draft={inputDraft} />
      </View>

      <OpeningOverlay visible={opening} />

      {showDebugControls ? (
        <DebugControls onReset={handleReset} onSkipToLink={handleSkipToLink} bottomInset={insets.bottom} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: imessage.screenBg,
  },
  deviceFrame: {
    flex: 1,
    backgroundColor: imessage.chatBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 8,
    backgroundColor: imessage.headerBg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: imessage.headerBorder,
    minHeight: layout.headerHeight,
  },
  headerSide: {
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSideRight: {
    justifyContent: 'flex-end',
    gap: 14,
  },
  headerCenterWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  groupAvatarStack: {
    width: 44,
    height: 32,
    marginBottom: 2,
  },
  groupAvatar: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: imessage.headerBg,
  },
  groupAvatarBack: {
    left: 0,
    top: 2,
    backgroundColor: imessage.uconnWhite,
  },
  groupAvatarFront: {
    right: 0,
    top: 0,
    backgroundColor: imessage.uconnBlue,
  },
  groupAvatarLetter: {
    color: imessage.uconnWhite,
    fontSize: 13,
    fontWeight: '600',
  },
  groupAvatarHusky: {
    fontSize: 13,
  },
  headerSubtitle: {
    ...fonts.headerSubtitle,
    color: imessage.groupSubtitle,
  },
  senderLabel: {
    ...fonts.senderName,
    color: imessage.senderLabel,
    marginLeft: 12,
    marginBottom: 2,
  },
  headerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  headerName: {
    ...fonts.headerName,
    color: imessage.headerTitle,
  },
  headerChevron: {
    fontSize: 13,
    color: 'rgba(60,60,67,0.45)',
    marginTop: 1,
  },
  chevronWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chevron: {
    fontSize: 28,
    lineHeight: 28,
    color: imessage.headerAction,
    marginTop: -2,
    marginRight: 2,
  },
  backBadge: {
    ...fonts.headerBack,
    color: imessage.headerAction,
  },
  headerIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: imessage.headerAction,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facetimeLens: {
    width: 10,
    height: 7,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: imessage.headerAction,
  },
  infoGlyph: {
    fontSize: 14,
    fontWeight: '600',
    color: imessage.headerAction,
    marginTop: -1,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 3,
    flexGrow: 1,
  },
  bubbleRow: {
    width: '100%',
    marginVertical: 1,
  },
  incomingRow: {
    alignItems: 'flex-start',
    maxWidth: '100%',
  },
  outgoingRow: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: layout.bubbleMaxWidth,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  incomingBubble: {
    backgroundColor: imessage.incomingBubble,
    borderRadius: layout.bubbleRadius,
    borderBottomLeftRadius: layout.bubbleTailRadius,
  },
  outgoingBubble: {
    backgroundColor: imessage.outgoingBubble,
    borderRadius: layout.bubbleRadius,
    borderBottomRightRadius: layout.bubbleTailRadius,
  },
  bubbleText: {
    ...fonts.message,
  },
  incomingText: {
    color: imessage.incomingText,
  },
  outgoingText: {
    color: imessage.outgoingText,
  },
  typingBubble: {
    backgroundColor: imessage.incomingBubble,
    borderRadius: layout.bubbleRadius,
    borderBottomLeftRadius: layout.bubbleTailRadius,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 58,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(100,100,105,0.55)',
  },
  timestampWrap: {
    alignItems: 'center',
    marginVertical: 8,
  },
  timestampText: {
    ...fonts.timestamp,
    color: imessage.timestamp,
  },
  linkOuter: {
    width: layout.linkCardMaxWidth,
    maxWidth: layout.linkCardMaxWidth,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: imessage.linkCardBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: imessage.linkCardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  linkPressable: {
    overflow: 'hidden',
  },
  linkPressed: {
    opacity: 0.9,
  },
  linkPreviewHero: {
    height: layout.linkHeroHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPreviewHeroContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  linkMeta: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 12,
    alignItems: 'flex-start',
  },
  linkIconBox: {
    width: layout.linkIconSize,
    height: layout.linkIconSize,
    borderRadius: 10,
    backgroundColor: imessage.linkPreviewDark,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  linkCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
    paddingRight: 4,
  },
  linkTitle: {
    ...fonts.linkTitle,
    color: imessage.incomingText,
  },
  linkSubtitle: {
    ...fonts.linkSubtitle,
    color: imessage.incomingText,
  },
  linkUrl: {
    ...fonts.linkUrl,
    color: imessage.linkUrl,
    marginTop: 2,
  },
  inputBar: {
    backgroundColor: imessage.inputBarBg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: imessage.inputBarBorder,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  plusButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(60,60,67,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  plusGlyph: {
    fontSize: 22,
    lineHeight: 22,
    color: 'rgba(60,60,67,0.55)',
    marginTop: -2,
  },
  inputField: {
    flex: 1,
    minHeight: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: imessage.inputFieldBorder,
    backgroundColor: imessage.inputFieldBg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  inputFieldActive: {
    borderColor: 'rgba(60,60,67,0.28)',
  },
  inputPlaceholder: {
    ...fonts.inputPlaceholder,
    color: imessage.placeholder,
  },
  inputDraft: {
    ...fonts.inputDraft,
  },
  trailingInputIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 4,
    minWidth: 32,
    justifyContent: 'center',
  },
  sendButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: imessage.outgoingBubble,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendArrow: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginTop: -1,
  },
  micGlyph: {
    fontSize: 18,
    opacity: 0.45,
  },
  appStoreDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(60,60,67,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appStoreA: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(60,60,67,0.55)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  overlayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 12,
    minWidth: 260,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  overlayTitle: {
    ...fonts.overlayTitle,
    color: imessage.incomingText,
    textAlign: 'center',
  },
  debugControls: {
    position: 'absolute',
    left: 10,
    flexDirection: 'row',
    gap: 8,
    zIndex: 20,
    opacity: 0.55,
  },
  debugButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  debugButtonText: {
    ...fonts.devControl,
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
});
