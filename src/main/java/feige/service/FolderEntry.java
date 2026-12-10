package feige.service;

import java.io.IOException;
import java.io.InputStream;

/** 文件夹里的一个文件：path 是相对于文件夹根的路径，open 时才开始读内容。 */
public interface FolderEntry {

    String getPath();

    InputStream open() throws IOException;
}
