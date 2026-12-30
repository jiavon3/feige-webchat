package feige;

import feige.domain.UserAccount;
import feige.service.ApiException;
import feige.service.ChatService;
import feige.service.ConversationView;
import feige.service.MessageView;
import feige.service.MessageWindow;
import feige.service.SearchPage;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ChatSearchTest extends AbstractFeigeTest {

    @Test
    void searchesOwnConversationCaseInsensitiveAndSkipsRecalled() {
        UserAccount user = accountService.register("搜索用户", "secret1");
        long hall = chatService.hallId();
        chatService.sendText(user.getId(), hall, "Hello 世界", null);
        MessageView recalled = chatService.sendText(user.getId(), hall, "hello recalled", null);
        chatService.recall(user.getId(), recalled.getId());
        chatService.sendText(user.getId(), hall, "another message", null);

        SearchPage page = chatService.search(user.getId(), hall, "hello", null, 30);
        assertFalse(page.isHasMore());
        assertEquals(1, page.getMessages().size());
        assertEquals("Hello 世界", page.getMessages().get(0).getBody());
    }

    @Test
    void searchPagesOlderResults() {
        UserAccount user = accountService.register("分页用户", "secret1");
        long hall = chatService.hallId();
        for (int i = 1; i <= 5; i++) {
            chatService.sendText(user.getId(), hall, "match " + i, null);
        }
        SearchPage first = chatService.search(user.getId(), hall, "match", null, 2);
        assertTrue(first.isHasMore());
        assertEquals(2, first.getMessages().size());
        assertEquals("match 5", first.getMessages().get(0).getBody());
        assertEquals("match 4", first.getMessages().get(1).getBody());

        SearchPage second = chatService.search(user.getId(), hall, "match",
                first.getMessages().get(1).getId(), 2);
        assertTrue(second.isHasMore());
        assertEquals("match 3", second.getMessages().get(0).getBody());

        SearchPage third = chatService.search(user.getId(), hall, "match",
                second.getMessages().get(1).getId(), 2);
        assertFalse(third.isHasMore());
        assertEquals(1, third.getMessages().size());
        assertEquals("match 1", third.getMessages().get(0).getBody());
    }

    @Test
    void outsiderCannotSearchDirectConversation() {
        UserAccount left = accountService.register("左方", "secret1");
        UserAccount right = accountService.register("右方", "secret1");
        UserAccount outsider = accountService.register("外部用户", "secret1");
        ConversationView direct = chatService.openDirect(left.getId(), right.getId());
        chatService.sendText(left.getId(), direct.getId(), "私聊关键词", null);
        ApiException ex = assertThrows(ApiException.class,
                () -> chatService.search(outsider.getId(), direct.getId(), "关键词", null, 30));
        assertEquals(ChatService.FORBIDDEN, ex.getMessage());
    }

    @Test
    void aroundReturnsTargetWithNeighborsAndFlags() {
        UserAccount user = accountService.register("上下文用户", "secret1");
        long hall = chatService.hallId();
        List<MessageView> sent = new ArrayList<MessageView>();
        for (int i = 1; i <= 7; i++) {
            sent.add(chatService.sendText(user.getId(), hall, "ctx " + i, null));
        }
        MessageView target = sent.get(3);
        MessageWindow window = chatService.around(user.getId(), hall, target.getId(), 2, 2);
        assertEquals(5, window.getMessages().size());
        assertEquals("ctx 2", window.getMessages().get(0).getBody());
        assertEquals("ctx 4", window.getMessages().get(2).getBody());
        assertEquals("ctx 6", window.getMessages().get(4).getBody());
        assertTrue(window.isHasOlder());
        assertTrue(window.isHasNewer());

        MessageWindow edge = chatService.around(user.getId(), hall, sent.get(0).getId(), 2, 2);
        assertFalse(edge.isHasOlder());
        assertTrue(edge.isHasNewer());
    }
}
