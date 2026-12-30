package feige.service;

import java.util.List;

public class MessageWindow {

    private final List<MessageView> messages;
    private final boolean hasOlder;
    private final boolean hasNewer;

    public MessageWindow(List<MessageView> messages, boolean hasOlder, boolean hasNewer) {
        this.messages = messages;
        this.hasOlder = hasOlder;
        this.hasNewer = hasNewer;
    }

    public List<MessageView> getMessages() {
        return messages;
    }

    public boolean isHasOlder() {
        return hasOlder;
    }

    public boolean isHasNewer() {
        return hasNewer;
    }
}
